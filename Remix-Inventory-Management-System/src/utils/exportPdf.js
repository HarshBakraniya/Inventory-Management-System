import { pdf } from '@react-pdf/renderer';
import React from 'react';
import { InvoiceDocument } from '../pdf/InvoiceDocument';

export async function generateDocumentPdf(
  doc,
  company,
  isProforma,
  fileName
) {
  const blob = await pdf(
    React.createElement(InvoiceDocument, { doc, company, isProforma })
  ).toBlob();

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
