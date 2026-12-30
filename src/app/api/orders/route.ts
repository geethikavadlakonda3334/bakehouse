import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getServerSession } from '@/lib/auth';
import { OrderModel } from '@/models/Order';
import { ProductModel } from '@/models/Product';
import { PRODUCTS, WeightOption, calculatePrice } from '@/data/products';

export const runtime = 'nodejs';

interface OrderItemInput {
  productId: string;
  weight: string;
  eggless?: boolean;
  cakeMessage?: string;
  quantity: number;
}

function resolveUnitPrice(
  product: (typeof PRODUCTS)[number],
  weight: string
): number {
  if (product.id === 'three-tier-wedding-cake') {
    if (weight === '2 Tiers (2 kg)') return 4299;
    if (weight === '4 Tiers (5 kg)') return 8999;
    return 5999;
  }
  if (product.hasWeightOptions && (weight === '500 g' || weight === '1 kg' || weight === '2 kg')) {
    return calculatePrice(product, weight as WeightOption);
  }
  return product.basePrice;
}

export async function GET() {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ orders: [] });
    }
    await connectDB();
    const orders = await OrderModel.find({ userId: session.userId })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();
    return NextResponse.json({ orders });
  } catch {
    return NextResponse.json({ orders: [] });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      customerName?: string;
      mobile?: string;
      address?: string;
      pinCode?: string;
      deliveryDate?: string;
      timeSlot?: string;
      paymentMethod?: 'UPI' | 'Card' | 'Cash on Delivery';
      couponCode?: string | null;
      items?: OrderItemInput[];
    };

    const customerName = body.customerName?.trim() ?? '';
    const mobile = body.mobile?.trim() ?? '';
    const address = body.address?.trim() ?? '';
    const pinCode = body.pinCode?.trim() ?? '';
    const deliveryDate = body.deliveryDate?.trim() ?? '';
    const timeSlot = body.timeSlot?.trim() ?? '';
    const paymentMethod = body.paymentMethod ?? 'UPI';
    const items = Array.isArray(body.items) ? body.items : [];

    if (customerName.length < 2) {
      return NextResponse.json({ error: 'Please enter your full name.' }, { status: 400 });
    }
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      return NextResponse.json(
        { error: 'Please enter a valid 10-digit Indian mobile number.' },
        { status: 400 }
      );
    }
    if (address.length < 8) {
      return NextResponse.json(
        { error: 'Please enter your complete delivery address.' },
        { status: 400 }
      );
    }
    if (!/^\d{6}$/.test(pinCode)) {
      return NextResponse.json(
        { error: 'Please enter a valid 6-digit Indian PIN code.' },
        { status: 400 }
      );
    }
    if (items.length === 0) {
      return NextResponse.json({ error: 'Your bag is empty.' }, { status: 400 });
    }

    const session = await getServerSession();
    if (!session) {
      return NextResponse.json(
        { error: 'Please sign in before placing an order.' },
        { status: 401 }
      );
    }
    let dbConnected = false;
    try {
      await connectDB();
      dbConnected = true;
    } catch {
      dbConnected = false;
    }

    // Recompute authoritative prices server-side
    const dbProducts = dbConnected ? await ProductModel.find({}).lean() : [];
    const verifiedItems = [];
    let subtotal = 0;

    for (const input of items) {
      const dbMatch = dbProducts.find((p) => p.id === input.productId);
      const staticMatch = PRODUCTS.find((p) => p.id === input.productId);
      const product = dbMatch
        ? {
            id: dbMatch.id,
            name: dbMatch.name,
            shortName: dbMatch.shortName,
            category: dbMatch.category,
            basePrice: dbMatch.basePrice,
            baseWeightLabel: dbMatch.baseWeightLabel,
            hasWeightOptions: dbMatch.hasWeightOptions,
            fixedWeightLabel: dbMatch.fixedWeightLabel,
            isEgglessDefault: dbMatch.isEgglessDefault,
            modelKind: dbMatch.modelKind,
            description: dbMatch.description,
            ingredients: dbMatch.ingredients,
            calories: dbMatch.calories,
            accentColor: dbMatch.accentColor,
          }
        : staticMatch;

      if (!product) {
        return NextResponse.json(
          { error: `Unknown product: ${input.productId}` },
          { status: 400 }
        );
      }

      const qty = Math.max(1, Math.min(25, Math.floor(Number(input.quantity) || 1)));
      const unitPrice = resolveUnitPrice(product, input.weight);
      subtotal += unitPrice * qty;

      verifiedItems.push({
        productId: product.id,
        shortName: product.shortName,
        category: product.category,
        weight: input.weight,
        eggless: input.eggless ?? true,
        cakeMessage: (input.cakeMessage ?? '').slice(0, 80),
        unitPrice,
        quantity: qty,
      });
    }

    let discount = 0;
    const couponCode = body.couponCode ?? null;
    if ((couponCode === 'BAKE15' || couponCode === 'CACAO15') && subtotal >= 1200) {
      discount = Math.round(subtotal * 0.15);
    } else if (couponCode === 'BERRYBOX' && subtotal >= 1000) {
      discount = 100;
    }

    const afterDiscount = Math.max(0, subtotal - discount);
    const deliveryCost = afterDiscount >= 999 || afterDiscount === 0 ? 0 : 49;
    const total = afterDiscount + deliveryCost;
    const orderNumber = `BH-${Math.floor(100000 + Math.random() * 900000)}`;

    if (dbConnected) {
      const created = await OrderModel.create({
        orderNumber,
        userId: session?.userId ?? null,
        customerName,
        mobile,
        address,
        pinCode,
        deliveryDate,
        timeSlot,
        paymentMethod,
        items: verifiedItems,
        subtotal,
        discount,
        deliveryCost,
        total,
        couponCode,
        status: 'confirmed',
      });

      return NextResponse.json(
        {
          order: {
            orderNumber: created.orderNumber,
            total: created.total,
            customerName: created.customerName,
            deliveryDate: created.deliveryDate,
            timeSlot: created.timeSlot,
            paymentMethod: created.paymentMethod,
            status: created.status,
          },
          savedToDatabase: true,
        },
        { status: 201 }
      );
    }

    return NextResponse.json(
      {
        order: {
          orderNumber,
          total,
          customerName,
          deliveryDate,
          timeSlot,
          paymentMethod,
          status: 'confirmed',
        },
        savedToDatabase: false,
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Unable to place order',
      },
      { status: 500 }
    );
  }
}
