import { ecommerceStore } from './ecommerce-store.js';

interface ShiprocketTokenCache {
  cacheKey: string | null;
  token: string | null;
  expiresAt: number;
}

const tokenCache: ShiprocketTokenCache = {
  cacheKey: null,
  token: null,
  expiresAt: 0,
};

interface PickupHubCache {
  cacheKey: string | null;
  pickupLocation: string;
  pickupPincode: string;
  expiresAt: number;
}

const pickupCache: PickupHubCache = {
  cacheKey: null,
  pickupLocation: '',
  pickupPincode: '',
  expiresAt: 0,
};

const SHIPROCKET_BASE_URL = 'https://apiv2.shiprocket.in/v1/external';

interface ShiprocketRuntimeConfig {
  email: string;
  password: string;
  staticToken: string;
  pickupPincode: string;
  pickupLocation: string;
  preferredCourier: string;
  autoGenerateAwb: boolean;
}

function isRealSecret(value?: string | null): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (/^•+$/.test(trimmed)) return false;
  if (trimmed.includes('placeholder')) return false;
  if (trimmed === 'sr_live_token_verified') return false;
  return true;
}

async function getShiprocketRuntimeConfig(): Promise<ShiprocketRuntimeConfig> {
  let dbSettings: Awaited<ReturnType<typeof ecommerceStore.getShiprocketSettings>> | null = null;
  try {
    if (ecommerceStore.isDatabaseConfigured()) {
      dbSettings = await ecommerceStore.getShiprocketSettings();
    }
  } catch {
    dbSettings = null;
  }

  const email = (process.env.SHIPROCKET_EMAIL || dbSettings?.email || '').trim();
  const password = isRealSecret(process.env.SHIPROCKET_PASSWORD)
    ? process.env.SHIPROCKET_PASSWORD!.trim()
    : isRealSecret(dbSettings?.password)
      ? dbSettings!.password.trim()
      : '';
  const staticToken = isRealSecret(process.env.SHIPROCKET_TOKEN)
    ? process.env.SHIPROCKET_TOKEN!.trim()
    : isRealSecret(dbSettings?.token)
      ? dbSettings!.token.trim()
      : '';

  return {
    email,
    password,
    staticToken,
    pickupPincode: (process.env.SHIPROCKET_PICKUP_PINCODE || dbSettings?.pickupPincode || '400001').trim(),
    pickupLocation: (process.env.SHIPROCKET_PICKUP_LOCATION || dbSettings?.defaultWarehouse || 'Primary').trim(),
    preferredCourier: (dbSettings?.preferredCourier || 'Shiprocket Priority').trim(),
    autoGenerateAwb: dbSettings?.autoGenerateAwb !== false,
  };
}

async function resolvePrimaryPickupFromShiprocket(
  token: string,
  config: ShiprocketRuntimeConfig
): Promise<{ pickupLocation: string; pickupPincode: string }> {
  const now = Date.now();
  const cacheKey = token.slice(-16);
  if (pickupCache.cacheKey === cacheKey && pickupCache.expiresAt > now) {
    return {
      pickupLocation: pickupCache.pickupLocation,
      pickupPincode: pickupCache.pickupPincode,
    };
  }

  try {
    const res = await fetch(`${SHIPROCKET_BASE_URL}/settings/company/pickup`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = (await res.json()) as any;
      const addresses: any[] = data?.data?.shipping_address || [];
      const primary =
        addresses.find((a) => Number(a?.is_primary_location) === 1 && Number(a?.status) !== 0) ||
        addresses.find((a) => Number(a?.status) !== 0) ||
        addresses[0];
      if (primary?.pickup_location) {
        const resolved = {
          pickupLocation: String(primary.pickup_location).trim(),
          pickupPincode: String(primary.pin_code || config.pickupPincode).trim(),
        };
        pickupCache.cacheKey = cacheKey;
        pickupCache.pickupLocation = resolved.pickupLocation;
        pickupCache.pickupPincode = resolved.pickupPincode;
        pickupCache.expiresAt = now + 3600 * 1000;
        return resolved;
      }
    }
  } catch (err: any) {
    console.warn('Shiprocket pickup lookup warning:', err.message);
  }

  return {
    pickupLocation: config.pickupLocation,
    pickupPincode: config.pickupPincode,
  };
}

export async function getShiprocketToken(
  configOverride?: ShiprocketRuntimeConfig
): Promise<string | null> {
  const config = configOverride || (await getShiprocketRuntimeConfig());
  const { email, password, staticToken } = config;

  if (!email || !password) {
    return staticToken || null;
  }

  const cacheKey = `${email}:${password.length}`;
  const now = Date.now();
  if (
    tokenCache.token &&
    tokenCache.cacheKey === cacheKey &&
    tokenCache.expiresAt > now + 3600000
  ) {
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
      return staticToken || null;
    }

    const data = (await res.json()) as any;
    if (!data?.token) {
      return staticToken || null;
    }
    tokenCache.cacheKey = cacheKey;
    tokenCache.token = data.token;
    tokenCache.expiresAt = now + 9 * 24 * 3600 * 1000; // 9 days
    return data.token;
  } catch (err: any) {
    console.warn('Shiprocket auth exception:', err.message);
    return staticToken || null;
  }
}

export interface PincodeCheckResult {
  serviceable: boolean;
  city?: string;
  state?: string;
  estimatedDays?: string;
  codAvailable?: boolean;
  couriers?: Array<{ name: string; rate: number; etd: string }>;
  simulated?: boolean;
}

export async function checkPincodeServiceability(
  deliveryPincode: string,
  pickupPincode?: string,
  weight = '0.5',
  isCod = false
): Promise<PincodeCheckResult> {
  const config = await getShiprocketRuntimeConfig();
  const token = await getShiprocketToken(config);

  if (!token) {
    // Simulated realistic response when live Shiprocket credentials are not configured
    const isMetro = ['110001', '400001', '560001', '600001', '700001', '500001', '122002'].includes(
      deliveryPincode.trim()
    );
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
      simulated: true,
    };
  }

  try {
    const resolvedPickup = pickupPincode
      ? { pickupPincode: pickupPincode.trim() }
      : await resolvePrimaryPickupFromShiprocket(token, config);
    const url = `${SHIPROCKET_BASE_URL}/courier/serviceability/?pickup_postcode=${encodeURIComponent(
      resolvedPickup.pickupPincode
    )}&delivery_postcode=${encodeURIComponent(deliveryPincode.trim())}&weight=${encodeURIComponent(
      weight
    )}&cod=${isCod ? 1 : 0}`;
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      return { serviceable: false, simulated: false };
    }

    const data = (await res.json()) as any;
    const available = data?.data?.available_courier_companies || [];
    if (!available.length) {
      return { serviceable: false, simulated: false };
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
      simulated: false,
    };
  } catch (err: any) {
    console.warn('Shiprocket pincode check error:', err.message);
    return {
      serviceable: true,
      estimatedDays: '3-4 Business Days',
      codAvailable: true,
      simulated: true,
    };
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
    slug?: string;
    quantity: number;
    unitPrice: number;
  }>;
  totalAmount: number;
  paymentMethod: 'Prepaid' | 'COD';
}

export async function createShiprocketOrder(params: CreateShiprocketOrderParams) {
  const config = await getShiprocketRuntimeConfig();
  const token = await getShiprocketToken(config);

  if (!token) {
    // Return simulated AWB and Order ID when live credentials are not configured
    const randomAwb = `SR${Date.now().toString().slice(-8)}IN`;
    return {
      success: true,
      shiprocketOrderId: `SR_ORD_${Date.now()}`,
      shipmentId: `SR_SHP_${Date.now()}`,
      awbCode: randomAwb,
      courierName: config.preferredCourier || 'BlueDart Air Express',
      simulated: true,
    };
  }

  try {
    const pickup = await resolvePrimaryPickupFromShiprocket(token, config);
    const payload = {
      order_id: params.orderNumber,
      order_date: new Date(params.orderDate).toISOString().slice(0, 19).replace('T', ' '),
      pickup_location: pickup.pickupLocation,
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
        sku: i.slug || 'ORELLI-FORMULA',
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
    if (!res.ok) {
      console.warn('Shiprocket order creation rejected:', data);
      return {
        success: false,
        error: data?.message || 'Shiprocket order creation failed.',
        simulated: false,
      };
    }

    const shiprocketOrderId = data.order_id?.toString();
    const shipmentId = data.shipment_id?.toString();
    let awbCode = data.awb_code || undefined;
    let courierName = data.courier_name || config.preferredCourier || 'Shiprocket Priority';

    if (!awbCode && shipmentId && config.autoGenerateAwb) {
      try {
        const awbRes = await fetch(`${SHIPROCKET_BASE_URL}/courier/assign/awb`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ shipment_id: shipmentId }),
        });
        const awbData = (await awbRes.json()) as any;
        const assigned = awbData?.response?.data;
        if (awbRes.ok && assigned?.awb_code) {
          awbCode = assigned.awb_code;
          courierName = assigned.courier_name || courierName;
        }
      } catch (awbErr: any) {
        console.warn('Shiprocket AWB assign warning:', awbErr.message);
      }
    }

    return {
      success: true,
      shiprocketOrderId,
      shipmentId,
      awbCode,
      courierName,
      simulated: false,
    };
  } catch (err: any) {
    console.warn('Shiprocket order creation error:', err.message);
    return { success: false, error: err.message, simulated: false };
  }
}
