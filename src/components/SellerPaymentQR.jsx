export default function SellerPaymentQR({value}) {
  return value?.url ? <img className="pn-seller-qr-image" src={value.url} alt="Seller payment QR code"/> : null;
}
