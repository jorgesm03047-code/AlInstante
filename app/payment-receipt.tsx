export function PaymentReceipt({ concept, amount, reference }: { concept?: string; amount?: string; reference?: string | null }) {
  return <div className="receipt-printer" role="status">
    <div className="printer-slot" aria-hidden="true" />
    <div className="printed-ticket">
      <img src="/icon.png" width="34" height="32" alt="ALInstante" />
      <strong>Pago confirmado</strong>
      {concept && <p>{concept}</p>}
      {amount && <b>{amount} <small>MXN</small></b>}
      <span className="receipt-paid">Pagado</span>
      {reference && <p className="receipt-reference">Referencia {reference}</p>}
    </div>
  </div>;
}
