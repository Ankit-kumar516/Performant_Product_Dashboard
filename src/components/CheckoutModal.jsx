export default function CheckoutModal({ cartCount, onClose }) {
  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="checkout-title" onClick={(event) => event.stopPropagation()}>
        <div className="modal__header">
          <div>
            <p className="eyebrow">Ready to finish</p>
            <h2 id="checkout-title">Checkout summary</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close checkout modal">
            ×
          </button>
        </div>
        <p className="modal__copy">
          You have {cartCount} item{cartCount === 1 ? '' : 's'} in the cart. This modal is loaded only when you open it.
        </p>
        <div className="modal__actions">
          <button type="button" className="secondary-button" onClick={onClose}>
            Keep shopping
          </button>
          <button type="button" className="primary-button">
            Place order
          </button>
        </div>
      </div>
    </div>
  )
}
