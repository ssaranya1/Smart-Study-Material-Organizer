import { Download, ExternalLink, X } from "lucide-react";

export default function PDFViewer({ material, onClose, onDownload, page = 1 }) {
  if (!material) return null;
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="pdf-modal" role="dialog" aria-modal="true" aria-labelledby="pdf-title">
        <header className="modal-header">
          <div><span className="eyebrow">PDF MATERIAL</span><h2 id="pdf-title">{material.title}</h2></div>
          <div className="modal-tools">
            <button className="button button-outline button-small" onClick={() => onDownload(material)}><Download size={15} /> Download</button>
            <button className="icon-button" aria-label="Close preview" onClick={onClose}><X size={19} /></button>
          </div>
        </header>
        {material.dataUrl ? (
          <iframe title={`PDF preview: ${material.title}`} src={`${material.dataUrl}#page=${page}`} className="pdf-frame" />
        ) : (
          <div className="sample-preview">
            <div className="pdf-placeholder"><ExternalLink size={23} /><strong>Sample material preview</strong><p>This demonstration entry does not include an attached PDF file. Upload a PDF to preview its contents here.</p></div>
          </div>
        )}
      </section>
    </div>
  );
}
