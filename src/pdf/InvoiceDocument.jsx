import React from 'react';
import { Document, Page, View, Text, StyleSheet } from '@react-pdf/renderer';

const GREEN = '#76B900';
const DARK = '#0f172a';
const MUTED = '#64748b';
const LIGHT_BG = '#f8fafc';
const BORDER = '#e2e8f0';

const styles = StyleSheet.create({
  page: { fontSize: 9, padding: 32, color: DARK },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  businessName: { fontSize: 15, fontWeight: 'bold' },
  docTitle: { fontSize: 13, fontWeight: 'bold', color: GREEN },
  muted: { color: MUTED, fontSize: 8 },
  bold: { fontWeight: 'bold' },
  divider: { borderBottomWidth: 1, borderBottomColor: BORDER, marginVertical: 8 },
  twoColBlock: { flexDirection: 'row', backgroundColor: LIGHT_BG, borderRadius: 4, padding: 10, marginBottom: 10 },
  col: { flex: 1 },
  colLabel: { color: GREEN, fontWeight: 'bold', fontSize: 7.5, marginBottom: 3 },
  termsBar: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8, fontSize: 8 },
  table: { borderWidth: 1, borderColor: BORDER, borderRadius: 4, marginBottom: 10 },
  tableHeaderRow: { flexDirection: 'row', backgroundColor: DARK, paddingVertical: 5 },
  tableRow: { flexDirection: 'row', paddingVertical: 5, borderTopWidth: 1, borderTopColor: BORDER },
  tableRowAlt: { backgroundColor: LIGHT_BG },
  th: { color: '#ffffff', fontSize: 7.5, fontWeight: 'bold', paddingHorizontal: 4 },
  td: { fontSize: 8, paddingHorizontal: 4 },
  colNum: { width: '5%' },
  colDesc: { width: '26%' },
  colHsn: { width: '10%' },
  colQty: { width: '8%', textAlign: 'right' },
  colRate: { width: '11%', textAlign: 'right' },
  colTax: { width: '11%', textAlign: 'right' },
  colTotal: { width: '13%', textAlign: 'right' },
  totalsBlock: { alignSelf: 'flex-end', width: '45%', marginBottom: 10 },
  totalsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 3 },
  grandTotalRow: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: DARK, paddingTop: 4, marginTop: 2 },
  statusBox: { backgroundColor: LIGHT_BG, borderRadius: 4, padding: 8, flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  footer: { position: 'absolute', bottom: 20, left: 32, right: 32, textAlign: 'center', fontSize: 7, color: MUTED },
  signatureBlock: { alignSelf: 'flex-end', alignItems: 'center', marginTop: 24 },
  signatureLine: { borderTopWidth: 1, borderTopColor: MUTED, width: 120, marginTop: 24, marginBottom: 3 },
});

function fmt(value, currencySymbol = 'Rs.', currencyCode = 'INR') {
  const num = typeof value === 'number' && !isNaN(value) ? value : 0;
  let prefix = (!currencySymbol || currencySymbol === '₹' || currencyCode === 'INR') ? 'Rs.' : currencySymbol;
  prefix = prefix.replace(/₹/g, 'Rs.');
  return `${prefix} ${num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function InvoiceDocument({ doc, company, isProforma }) {
  const d = doc;
  const isPurchase = Boolean(d && d.type === 'Purchase');

  const defaultCompanyName = company?.businessName?.trim() || 'Inflix Logistics Pvt Ltd';
  const defaultCompanyGstin = company?.gstin || company?.taxRegistrationNumber || '24ABCDE1234F1Z5'; // TODO: replace with Inflix's real registered GSTIN before production use
  const defaultCompanyAddress = company?.address || '101 Tech Park, SG Highway, Ahmedabad, Gujarat - 380015';

  const ourDetails = {
    name: doc?.ourDetails?.name?.trim() || defaultCompanyName,
    billingAddress: doc?.ourDetails?.billingAddress || doc?.ourDetails?.address || defaultCompanyAddress,
    address: doc?.ourDetails?.address || doc?.ourDetails?.billingAddress || defaultCompanyAddress,
    gstin: doc?.ourDetails?.gstin || defaultCompanyGstin,
    taxId: doc?.ourDetails?.taxId || doc?.ourDetails?.gstin || defaultCompanyGstin,
    state: doc?.ourDetails?.state || company?.state || 'Gujarat',
    ...(doc?.ourDetails || {}),
  };
  if (!ourDetails.name) ourDetails.name = defaultCompanyName;
  if (!ourDetails.gstin) ourDetails.gstin = defaultCompanyGstin;

  const otherDetails =
    doc?.otherPartyDetails ||
    doc?.buyerDetails ||
    doc?.supplierDetails || {
      name: 'Client Party',
      billingAddress: '',
      gstin: 'Unregistered',
      taxId: 'Unregistered',
      state: doc?.placeOfSupply || company?.state || '',
    };

  // Correct party roles: for Purchase docs, the OTHER party is the real supplier;
  // for Sales docs, WE are the supplier. Never swap this.
  const billedByParty = isPurchase ? otherDetails : ourDetails;
  const deliveredToParty = isPurchase ? ourDetails : otherDetails;
  const deliveredToLabel = isPurchase ? 'DELIVERED TO (RECEIVED BY):' : 'SHIPPED / CONSIGNED TO (BUYER):';

  const title = isProforma ? 'PROFORMA INVOICE' : isPurchase ? 'PURCHASE BILL' : 'TAX INVOICE';
  const voucherLabel = isProforma ? 'Proforma No.' : 'Voucher No.';
  const voucherNumber = doc?.invoiceNumber ?? doc?.proformaNumber ?? '';
  const isInterState = Boolean(doc?.isInterState);
  const cur = (v) => fmt(v ?? 0, company?.currencySymbol, company?.currencyCode);

  const taxIdLabel = company?.taxRegime === 'VAT' ? 'VAT Reg' : company?.taxRegime === 'SALES_TAX' ? 'Tax ID' : 'GSTIN';
  const companyTaxId = company?.taxRegistrationNumber || company?.gstin || defaultCompanyGstin;

  const items = Array.isArray(doc?.items) ? doc.items : [];
  const taxableValue = doc?.totalTaxableValue ?? 0;
  const totalIgst = doc?.totalIgst ?? doc?.totalTax ?? 0;
  const totalCgst = doc?.totalCgst ?? 0;
  const totalSgst = doc?.totalSgst ?? 0;
  const roundOff = doc?.roundOff ?? 0;
  const totalAmount = doc?.totalAmount ?? 0;
  const amountPaid = doc?.amountPaid ?? 0;
  const balanceDue = Math.max(0, totalAmount - amountPaid);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.businessName}>{company?.businessName?.trim() || ourDetails.name || 'Inflix Logistics Pvt Ltd'}</Text>
            <Text style={styles.muted}>{company?.address || ourDetails.address || '-'}</Text>
            <Text style={styles.muted}>{taxIdLabel}: {companyTaxId}</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.docTitle}>{title}</Text>
            <Text style={styles.muted}>{voucherLabel}: {voucherNumber}</Text>
            <Text style={styles.muted}>Issue Date: {doc?.issueDate || '-'}</Text>
            <Text style={styles.muted}>
              {isProforma
                ? `Valid Until: ${doc?.validUntil || '-'}`
                : `Due Date: ${doc?.dueDate || '-'}`}
            </Text>
          </View>
        </View>
        <View style={styles.divider} />

        {/* Billed By / Delivered To */}
        <View style={styles.twoColBlock}>
          <View style={styles.col}>
            <Text style={styles.colLabel}>BILLED BY (SUPPLIER):</Text>
            <Text style={styles.bold}>{billedByParty?.name || company?.businessName || '-'}</Text>
            {(billedByParty?.supplierType || billedByParty?.customerType) && (
              <Text style={[styles.muted, { color: GREEN, fontSize: 7.5, fontWeight: 'bold' }]}>
                {billedByParty.supplierType || billedByParty.customerType}
              </Text>
            )}
            <Text style={styles.muted}>{billedByParty?.billingAddress || billedByParty?.address || '-'}</Text>
            <Text style={styles.muted}>
              {taxIdLabel}: {billedByParty?.gstin || billedByParty?.taxId || 'Unregistered'}
            </Text>
          </View>
          <View style={styles.col}>
            <Text style={styles.colLabel}>{deliveredToLabel}</Text>
            <Text style={styles.bold}>{deliveredToParty?.name || '-'}</Text>
            {(deliveredToParty?.customerType || deliveredToParty?.supplierType) && (
              <Text style={[styles.muted, { color: GREEN, fontSize: 7.5, fontWeight: 'bold' }]}>
                {deliveredToParty.customerType || deliveredToParty.supplierType}
              </Text>
            )}
            <Text style={styles.muted}>{deliveredToParty?.shippingAddress || deliveredToParty?.billingAddress || deliveredToParty?.address || '-'}</Text>
            <Text style={styles.muted}>
              {taxIdLabel}: {deliveredToParty?.gstin || deliveredToParty?.taxId || 'Unregistered'}
            </Text>
          </View>
        </View>

        {/* Terms bar */}
        <View style={styles.termsBar}>
          <Text>Terms of Delivery: {doc?.termsOfDelivery || company?.defaultTermsOfDelivery || 'Door Delivery'}</Text>
          <Text>Payment Terms: {doc?.paymentTerms || company?.defaultPaymentTerms || 'Net 30 Days'}</Text>
          <Text>Place of Supply: {doc?.placeOfSupply || company?.state || '-'}</Text>
        </View>

        {/* Line items table */}
        <View style={styles.table}>
          <View style={styles.tableHeaderRow}>
            <Text style={[styles.th, styles.colNum]}>#</Text>
            <Text style={[styles.th, styles.colDesc]}>Description</Text>
            <Text style={[styles.th, styles.colHsn]}>HSN</Text>
            <Text style={[styles.th, styles.colQty]}>Qty</Text>
            <Text style={[styles.th, styles.colRate]}>Rate</Text>
            {isInterState ? (
              <Text style={[styles.th, styles.colTax]}>IGST</Text>
            ) : (
              <>
                <Text style={[styles.th, styles.colTax]}>CGST</Text>
                <Text style={[styles.th, styles.colTax]}>SGST</Text>
              </>
            )}
            <Text style={[styles.th, styles.colTotal]}>Total</Text>
          </View>
          {items.map((item, idx) => (
            <View key={idx} style={[styles.tableRow, idx % 2 === 1 ? styles.tableRowAlt : {}]}>
              <Text style={[styles.td, styles.colNum]}>{idx + 1}</Text>
              <Text style={[styles.td, styles.colDesc]}>{item?.description || 'Item'}</Text>
              <Text style={[styles.td, styles.colHsn]}>{item?.hsnCode || '-'}</Text>
              <Text style={[styles.td, styles.colQty]}>{Number(item?.quantity ?? 0)}</Text>
              <Text style={[styles.td, styles.colRate]}>{Number(item?.unitPrice ?? 0).toFixed(2)}</Text>
              {isInterState ? (
                <Text style={[styles.td, styles.colTax]}>{Number(item?.igstAmount ?? item?.taxAmount ?? 0).toFixed(2)}</Text>
              ) : (
                <>
                  <Text style={[styles.td, styles.colTax]}>{Number(item?.cgstAmount ?? 0).toFixed(2)}</Text>
                  <Text style={[styles.td, styles.colTax]}>{Number(item?.sgstAmount ?? 0).toFixed(2)}</Text>
                </>
              )}
              <Text style={[styles.td, styles.colTotal]}>{Number(item?.lineTotal ?? 0).toFixed(2)}</Text>
            </View>
          ))}
        </View>

        {/* Totals */}
        <View style={styles.totalsBlock}>
          <View style={styles.totalsRow}>
            <Text style={styles.muted}>Taxable Subtotal:</Text>
            <Text>{cur(taxableValue)}</Text>
          </View>
          {isInterState ? (
            <View style={styles.totalsRow}>
              <Text style={styles.muted}>IGST:</Text>
              <Text>{cur(totalIgst)}</Text>
            </View>
          ) : (
            <>
              <View style={styles.totalsRow}>
                <Text style={styles.muted}>CGST:</Text>
                <Text>{cur(totalCgst)}</Text>
              </View>
              <View style={styles.totalsRow}>
                <Text style={styles.muted}>SGST:</Text>
                <Text>{cur(totalSgst)}</Text>
              </View>
            </>
          )}
          {roundOff !== 0 && (
            <View style={styles.totalsRow}>
              <Text style={styles.muted}>Round Off:</Text>
              <Text>{cur(roundOff)}</Text>
            </View>
          )}
          <View style={styles.grandTotalRow}>
            <Text style={styles.bold}>Total Amount:</Text>
            <Text style={styles.bold}>{cur(totalAmount)}</Text>
          </View>
        </View>

        <Text style={[styles.muted, { fontStyle: 'italic', marginBottom: 10 }]}>
          Transportation: {doc?.transportationNote || company?.transportationNote || 'Transportation will be extra, as actual.'}
        </Text>

        {!isProforma && (
          <>
            {isPurchase ? (
              (billedByParty?.bankName || billedByParty?.bankAccountNumber || billedByParty?.supplierType === 'Manufacturer' || billedByParty?.supplierType === 'Authorized Distributor') && (
                <>
                  <Text style={styles.bold}>Vendor Remittance Details:</Text>
                  <Text style={[styles.muted, { marginBottom: 8 }]}>
                    Bank: {billedByParty?.bankName || '-'}  |  A/C: {billedByParty?.bankAccountNumber || '-'}  |  IFSC: {billedByParty?.bankIfsc || '-'}
                  </Text>
                </>
              )
            ) : (
              <>
                <Text style={styles.bold}>Payment Details:</Text>
                <Text style={[styles.muted, { marginBottom: 8 }]}>
                  Bank: {company?.bankName || '-'}  |  A/C: {company?.bankAccountNumber || '-'}  |  IFSC: {company?.bankIfsc || '-'}
                </Text>
              </>
            )}

            <Text style={styles.bold}>Declaration:</Text>
            <Text style={[styles.muted, { marginBottom: 10 }]}>
              {doc?.declarationText || company?.declarationText || 'We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct.'}
            </Text>

            <View style={styles.statusBox}>
              <Text style={styles.bold}>Settlement Status: {doc?.status || 'Outstanding'}</Text>
              <Text style={styles.muted}>Paid: {cur(amountPaid)}</Text>
              <Text
                style={[
                  styles.bold,
                  {
                    color: balanceDue > 0 ? '#dc2626' : '#16a34a',
                  },
                ]}
              >
                Balance Due: {cur(balanceDue)}
              </Text>
            </View>

            <Text style={{ color: GREEN, fontWeight: 'bold', textAlign: 'center', marginBottom: 8 }}>
              {doc?.thankYouNote || company?.thankYouNote || 'Thank you for doing business with us!'}
            </Text>

            <View style={styles.signatureBlock}>
              <Text style={styles.muted}>For {company?.businessName || 'Company'}</Text>
              <View style={styles.signatureLine} />
              <Text style={styles.muted}>{company?.authorizedSignatoryLabel || 'Authorised Signatory'}</Text>
            </View>
          </>
        )}

        {isProforma && doc?.notes && (
          <Text style={[styles.muted, { marginBottom: 8 }]}>
            Note: {doc.notes}
          </Text>
        )}

        <Text style={styles.footer}>This is a computer generated document and does not require a physical signature.</Text>
      </Page>
    </Document>
  );
}
