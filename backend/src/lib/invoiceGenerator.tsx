import React from 'react';
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  pdf,
} from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: {
    padding: 36,
    fontSize: 9,
    fontFamily: 'Helvetica',
    color: '#000731',
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 1.5,
    borderBottomColor: '#B8976C',
    paddingBottom: 16,
    marginBottom: 20,
  },
  brandTitle: {
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    letterSpacing: 2,
    color: '#000731',
  },
  brandSub: {
    fontSize: 8,
    color: '#B8976C',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginTop: 2,
  },
  brandAddress: {
    fontSize: 7.5,
    color: '#5A5D6B',
    marginTop: 6,
    lineHeight: 1.3,
  },
  invoiceMetaRight: {
    alignItems: 'flex-end',
  },
  invoiceTag: {
    fontSize: 16,
    fontFamily: 'Helvetica-Bold',
    color: '#000731',
  },
  metaText: {
    fontSize: 8,
    color: '#5A5D6B',
    marginTop: 2,
  },
  billShipSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    backgroundColor: '#FAF8F5',
    padding: 12,
    borderRadius: 2,
  },
  billCol: {
    width: '48%',
  },
  sectionTitle: {
    fontSize: 8,
    fontFamily: 'Helvetica-Bold',
    color: '#B8976C',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  personName: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    color: '#000731',
    marginBottom: 2,
  },
  personDetails: {
    fontSize: 8,
    color: '#5A5D6B',
    lineHeight: 1.4,
  },
  table: {
    marginTop: 10,
    marginBottom: 20,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#000731',
    color: '#FAF8F5',
    paddingVertical: 6,
    paddingHorizontal: 8,
    fontSize: 8,
    fontFamily: 'Helvetica-Bold',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 0.5,
    borderBottomColor: '#E2E8F0',
    paddingVertical: 8,
    paddingHorizontal: 8,
    fontSize: 8,
  },
  colDesc: { width: '45%' },
  colHsn: { width: '15%', textAlign: 'center' },
  colQty: { width: '10%', textAlign: 'center' },
  colPrice: { width: '15%', textAlign: 'right' },
  colTotal: { width: '15%', textAlign: 'right' },
  summaryContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 20,
  },
  summaryBox: {
    width: '45%',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
    fontSize: 8.5,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#000731',
    paddingTop: 6,
    marginTop: 4,
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    color: '#000731',
  },
  footer: {
    marginTop: 'auto',
    borderTopWidth: 0.5,
    borderTopColor: '#CBD5E1',
    paddingTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: 7,
    color: '#8E909A',
  },
  sealNotice: {
    color: '#B8976C',
    fontFamily: 'Helvetica-Bold',
    textTransform: 'uppercase',
  },
});

export interface InvoiceData {
  invoiceNumber: string;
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
    hsnCode?: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }>;
  subtotal: number;
  taxAmount: number;
  shippingFee: number;
  grandTotal: number;
  paymentMethod: string;
  paymentId?: string;
}

export function InvoiceDocument({ data }: { data: InvoiceData }) {
  const taxableAmount = Math.round(data.subtotal / 1.18);
  const cgst = Math.round((data.taxAmount || data.subtotal - taxableAmount) / 2);
  const sgst = cgst;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.brandTitle}>ORELLI PARIS</Text>
            <Text style={styles.brandSub}>Haute Skincare &amp; Laboratoires</Text>
            <Text style={styles.brandAddress}>
              Rue de la Paix, 75002 Paris, France{'\n'}
              Indian Distribution: ORELLI Luxury Private Limited{'\n'}
              GSTIN: 07AAFCO1234F1Z8 | HSN: 330499 (Cosmetics)
            </Text>
          </View>
          <View style={styles.invoiceMetaRight}>
            <Text style={styles.invoiceTag}>TAX INVOICE</Text>
            <Text style={styles.metaText}>Invoice N°: {data.invoiceNumber}</Text>
            <Text style={styles.metaText}>Order Ref: #{data.orderNumber}</Text>
            <Text style={styles.metaText}>Date: {data.orderDate}</Text>
            <Text style={styles.metaText}>Payment: {data.paymentMethod} {data.paymentId ? `(${data.paymentId})` : ''}</Text>
          </View>
        </View>

        {/* Customer & Shipping Details */}
        <View style={styles.billShipSection}>
          <View style={styles.billCol}>
            <Text style={styles.sectionTitle}>Billed To</Text>
            <Text style={styles.personName}>{data.customerName}</Text>
            <Text style={styles.personDetails}>
              Email: {data.customerEmail}{'\n'}
              Phone: {data.customerPhone}{'\n'}
              State of Supply: {data.shippingAddress.state} (Code 07)
            </Text>
          </View>

          <View style={styles.billCol}>
            <Text style={styles.sectionTitle}>Shipped To</Text>
            <Text style={styles.personName}>{data.customerName}</Text>
            <Text style={styles.personDetails}>
              {data.shippingAddress.line1}{'\n'}
              {data.shippingAddress.line2 ? `${data.shippingAddress.line2}\n` : ''}
              {data.shippingAddress.city}, {data.shippingAddress.state} - {data.shippingAddress.pincode}{'\n'}
              Fulfillment: Shiprocket Express Air Priority
            </Text>
          </View>
        </View>

        {/* Items Table */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={styles.colDesc}>Formulation &amp; Description</Text>
            <Text style={styles.colHsn}>HSN Code</Text>
            <Text style={styles.colQty}>Qty</Text>
            <Text style={styles.colPrice}>Rate (₹)</Text>
            <Text style={styles.colTotal}>Total (₹)</Text>
          </View>

          {data.items.map((item, idx) => (
            <View key={idx} style={styles.tableRow}>
              <Text style={styles.colDesc}>{item.name}</Text>
              <Text style={styles.colHsn}>{item.hsnCode || '330499'}</Text>
              <Text style={styles.colQty}>{item.quantity}</Text>
              <Text style={styles.colPrice}>₹{item.unitPrice.toLocaleString('en-IN')}</Text>
              <Text style={styles.colTotal}>₹{item.total.toLocaleString('en-IN')}</Text>
            </View>
          ))}
        </View>

        {/* Summary Breakdown */}
        <View style={styles.summaryContainer}>
          <View style={styles.summaryBox}>
            <View style={styles.summaryRow}>
              <Text>Taxable Value:</Text>
              <Text>₹{taxableAmount.toLocaleString('en-IN')}.00</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text>CGST (9%):</Text>
              <Text>₹{cgst.toLocaleString('en-IN')}.00</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text>SGST (9%):</Text>
              <Text>₹{sgst.toLocaleString('en-IN')}.00</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text>Shipping &amp; Insurance:</Text>
              <Text>{data.shippingFee === 0 ? 'COMPLIMENTARY' : `₹${data.shippingFee}`}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text>Grand Total (INR):</Text>
              <Text>₹{data.grandTotal.toLocaleString('en-IN')}.00</Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text>
            This is a computer-generated GST tax invoice. No physical signature required.{'\n'}
            Formulated in Paris, France &middot; Customer Concierge: concierge@orelli-paris.com
          </Text>
          <Text style={styles.sealNotice}>
            ORELLI PARIS OFFICIAL TAX SEAL
          </Text>
        </View>
      </Page>
    </Document>
  );
}

/**
 * Generates an in-memory PDF Buffer for attaching to emails or saving
 */
export async function generateInvoicePdfBuffer(data: InvoiceData): Promise<Buffer> {
  const doc = <InvoiceDocument data={data} />;
  const asPdf = pdf(doc);
  const blob = await asPdf.toBlob();
  const arrayBuffer = await blob.arrayBuffer();
  return Buffer.from(arrayBuffer);
}
