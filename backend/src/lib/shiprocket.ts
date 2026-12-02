interface ShiprocketTokenCache {
  token: string | null;
  expiresAt: number;
}

const tokenCache: ShiprocketTokenCache = {
  token: null,
  expiresAt: 0,
};

const SHIPROCKET_BASE_URL = 'https://apiv2.shiprocket.in/v1/external';

export async function getShiprocketToken(): Promise<string | null> {
  const email = process.env.SHIPROCKET_EMAIL;
  const password = process.env.SHIPROCKET_PASSWORD;

  if (!email || !password) {
    return null; // Sandbox fallback mode
  }

  const now = Date.now();
  if (tokenCache.token && tokenCache.expiresAt > now + 3600000) {
    return tokenCache.token;
  }

  try {
    const res = await fetch(`${SHIPROCKET_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      console.warn('Shiprocket auth failed:', await res.text());
      return null;
    }

    const data = (await res.json()) as any;
    tokenCache.token = data.token;
    tokenCache.expiresAt = now + 9 * 24 * 3600 * 1000; // 9 days
    return data.token;
  } catch (err: any) {
    console.warn('Shiprocket auth exception:', err.message);
    return null;
  }
}

export interface PincodeCheckResult {
  serviceable: boolean;
  city?: string;
  state?: string;
  estimatedDays?: string;
  codAvailable?: boolean;
  couriers?: Array<{ name: string; rate: number; etd: string }>;
}

export async function checkPincodeServiceability(
  deliveryPincode: string,
  pickupPincode = '110001',
  weight = '0.5',
  isCod = false
): Promise<PincodeCheckResult> {
  const token = await getShiprocketToken();

  if (!token) {
    // Simulated realistic response for sandbox / demo
    const isMetro = ['110001', '400001', '560001', '600001', '700001', '500001', '122002'].includes(deliveryPincode.trim());
    return {
      serviceable: true,
      city: isMetro ? 'Metro Zone A' : 'Standard Zone B',
      state: 'India',
      estimatedDays: isMetro ? '2-3 Business Days' : '3-4 Business Days',
      codAvailable: true,
      couriers: [
        { name: 'BlueDart Air Express', rate: 95, etd: '2 days' },
        { name: 'Delhivery Surface', rate: 65, etd: '3 days' },
      ],
    };
  }

  try {
    const url = `${SHIPROCKET_BASE_URL}/courier/serviceability/?pickup_postcode=${pickupPincode}&delivery_postcode=${deliveryPincode}&weight=${weight}&cod=${isCod ? 1 : 0}`;
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      return { serviceable: false };
    }

    const data = (await res.json()) as any;
    const available = data?.data?.available_courier_companies || [];
    if (!available.length) {
      return { serviceable: false };
    }

    const bestCourier = available[0];
    return {
      serviceable: true,
      city: bestCourier?.city || 'Verified Zone',
      state: bestCourier?.state || 'Verified State',
      estimatedDays: `${bestCourier?.estimated_delivery_days || 3} Business Days`,
      codAvailable: bestCourier?.cod === 1,
      couriers: available.slice(0, 3).map((c: any) => ({
        name: c.courier_name,
        rate: c.rate,
        etd: `${c.estimated_delivery_days} days`,
      })),
    };
  } catch (err: any) {
    console.warn('Shiprocket pincode check error:', err.message);
    return { serviceable: true, estimatedDays: '3-4 Business Days', codAvailable: true };
  }
}

export interface CreateShiprocketOrderParams {
  orderNumber: string;
  orderDate: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: Array<{
    name: string;
    quantity: number;
    unitPrice: number;
  }>;
  totalAmount: number;
  paymentMethod: 'Prepaid' | 'COD';
}

export async function createShiprocketOrder(params: CreateShiprocketOrderParams) {
  const token = await getShiprocketToken();

  if (!token) {
    // Return simulated AWB and Order ID
    const randomAwb = `SR${Date.now().toString().slice(-8)}IN`;
    return {
      success: true,
      shiprocketOrderId: `SR_ORD_${Date.now()}`,
      shipmentId: `SR_SHP_${Date.now()}`,
      awbCode: randomAwb,
      courierName: 'BlueDart Air Express',
      simulated: true,
    };
  }

  try {
    const payload = {
      order_id: params.orderNumber,
      order_date: new Date(params.orderDate).toISOString().slice(0, 19).replace('T', ' '),
      pickup_location: 'Primary Delhi Warehouse',
      billing_customer_name: params.customerName,
      billing_last_name: '',
      billing_address: params.shippingAddress.line1,
      billing_address_2: params.shippingAddress.line2 || '',
      billing_city: params.shippingAddress.city,
      billing_pincode: params.shippingAddress.pincode,
      billing_state: params.shippingAddress.state,
      billing_country: 'India',
      billing_email: params.customerEmail,
      billing_phone: params.customerPhone,
      shipping_is_billing: true,
      order_items: params.items.map((i) => ({
        name: i.name,
        sku: 'ORELLI-FORMULA',
        units: i.quantity,
        selling_price: i.unitPrice,
        hsn: 330499,
      })),
      payment_method: params.paymentMethod,
      sub_total: params.totalAmount,
      length: 15,
      breadth: 15,
      height: 10,
      weight: 0.5,
    };

    const res = await fetch(`${SHIPROCKET_BASE_URL}/orders/create/adhoc`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const data = (await res.json()) as any;
    return {
      success: res.ok,
      shiprocketOrderId: data.order_id?.toString(),
      shipmentId: data.shipment_id?.toString(),
      awbCode: data.awb_code,
      courierName: data.courier_name || 'Shiprocket Priority',
    };
  } catch (err: any) {
    console.warn('Shiprocket order creation error:', err.message);
    return { success: false, error: err.message };
  }
}
