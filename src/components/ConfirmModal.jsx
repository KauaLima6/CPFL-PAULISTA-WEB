export default function ConfirmModal({
  aberto,
  titulo = "Confirmar exclusão",
  mensagem,
  textoConfirmar = "Excluir",
  textoCancelar = "Cancelar",
  onConfirmar,
  onCancelar,
}) {
  if (!aberto) return null;

  return (
    <div className="confirm-overlay" onClick={onCancelar}>
      <div className="confirm-card" onClick={(e) => e.stopPropagation()}>
        <div className="confirm-icon">!</div>
        <h3 className="confirm-title">{titulo}</h3>
        <p className="confirm-message">{mensagem}</p>

        <div className="confirm-actions">
          <button
            type="button"
            className="confirm-btn-cancel"
            onClick={onCancelar}
          >
            {textoCancelar}
          </button>
          <button
            type="button"
            className="confirm-btn-danger"
            onClick={onConfirmar}
          >
            {textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  );
}
