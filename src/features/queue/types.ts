/** One document waiting for a barcode repair, as the backend sends it. */
export type QueueDocument = {
  id: string;
  fileName: string;
  /** Why it needs a repair, e.g. "Barcode checksum failed". */
  reason: string;
  /** Where to load the PDF from. */
  pdfUrl: string;
};
