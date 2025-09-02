import { useState } from 'react';
import './Space.css';
import { useSelector } from 'react-redux';
import { BiFullscreen } from 'react-icons/bi';

function VideoList({ videos }) {
  const host = "http://localhost:5173/flask/";
  const { category, query } = useSelector((state) => state.category);

  const [showId, setShowId] = useState(null); 
  const [error, setError] = useState(null); 
  const [modalFile, setModalFile] = useState(null); 

  console.log('Show ID:', showId);
  console.log('Selected Category:', category);

  const filteredVideos = category
    ? videos.filter((item) =>
      item.category.toLowerCase().includes(category.toLowerCase()) &&
      item.description.toLowerCase().includes(query.toLowerCase())
    )
    : videos;

  const onToggleHandle = (id) => {
    setShowId((prevId) => (prevId === id ? null : id));
  };

  const openModal = (video) => {
    setModalFile(video);
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
  };

  const closeModal = () => {
    setModalFile(null);
    document.body.style.overflow = 'unset'; // Restore scrolling
  };

  const fileTypes = [
    "PDF (.pdf)", "Word Document (.doc)", "Word Document (.docx)", "OpenDocument Text (.odt)",
    "Rich Text Format (.rtf)", "Plain Text (.txt)", "Markdown (.md)", "LaTeX (.tex)",
    "Excel Spreadsheet (.xls)", "Excel Spreadsheet (.xlsx)", "Comma-Separated Values (.csv)",
    "OpenDocument Spreadsheet (.ods)", "Tab-Separated Values (.tsv)", "PowerPoint Presentation (.ppt)",
    "PowerPoint Presentation (.pptx)", "OpenDocument Presentation (.odp)", "Keynote Presentation (.key)",
    "JPEG (.jpg, .jpeg)", "PNG (.png)", "GIF (.gif)", "Bitmap (.bmp)", "SVG (.svg)", "WebP (.webp)",
    "TIFF (.tiff)", "ZIP Archive (.zip)", "RAR Archive (.rar)", "7-Zip Archive (.7z)", "TAR Archive (.tar)",
    "Gzip (.gz)", "HTML (.html, .htm)", "CSS (.css)", "JavaScript (.js)", "JSON (.json)", "XML (.xml)",
    "Python (.py)", "Java (.java)", "C++ (.cpp)", "C (.c)", "PHP (.php)", "Video (.mp4)", "Audio (.mp3)",
    "Audio (.wav)", "Video (.mov)", "Video (.avi)", "Executable (.exe)", "Android Package (.apk)",
    "Disk Image (.iso)", "Dynamic Link Library (.dll)", "Log File (.log)", "Backup File (.bak)", "Other"
  ];

  const supportedExtensions = new Set();
  fileTypes.forEach((typeStr) => {
    const match = typeStr.match(/\(\.([^)]+)\)/);
    if (match) {
      const extsStr = match[1];
      const exts = extsStr.split(', .').map((e) => e.toLowerCase());
      exts.forEach((ext) => supportedExtensions.add(ext));
    }
  });

  const getExtension = (filename) => filename.split('.').pop().toLowerCase();

  const getFileIcon = (ext) => {
    if (['mp4', 'mov', 'avi'].includes(ext)) return '🎥';
    if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'webp', 'tiff'].includes(ext)) return '🖼️';
    if (ext === 'pdf') return '📄';
    if (['mp3', 'wav'].includes(ext)) return '🎵';
    if (['doc', 'docx', 'txt', 'rtf', 'md'].includes(ext)) return '📝';
    if (['xls', 'xlsx', 'csv'].includes(ext)) return '📊';
    if (['ppt', 'pptx'].includes(ext)) return '📊';
    if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) return '📦';
    if (['html', 'css', 'js', 'json', 'xml', 'py', 'java', 'cpp', 'c', 'php'].includes(ext)) return '💻';
    return '📁';
  };

  // Fixed URL construction
  const buildCleanUrl = (path) => {
    if (path.startsWith('/')) {
      return host.endsWith('/') ? host + path.slice(1) : host + path;
    } else {
      return host.endsWith('/') ? host + path : host + '/' + path;
    }
  };

  // Handle proper file download
  const handleDownload = async (e, url, filename, ext) => {
    e.preventDefault();

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: ext === 'pdf' ? {
          'Accept': 'application/pdf',
        } : {}
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const blob = await response.blob();

      // Ensure correct MIME type for PDF
      const finalBlob = ext === 'pdf'
        ? new Blob([blob], { type: 'application/pdf' })
        : blob;

      const downloadUrl = window.URL.createObjectURL(finalBlob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);

    } catch (error) {
      setError(`Download failed: ${error.message}`);
      console.error('Download error:', error);
    }
  };

  const getPreview = (url, ext, isModal = false) => {
    const cleanUrl = buildCleanUrl(url);


    if (['mp4', 'mov', 'avi'].includes(ext)) {
      return (
        <video
          src={cleanUrl}
          controls
          className={isModal ? 'modal-video' : 'video-item'}
          onError={() => setError(`Video failed to load: ${cleanUrl}`)}
        />
      );
    } else if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'webp', 'tiff'].includes(ext)) {
      return (
        <img
          src={cleanUrl}
          alt="Preview"
          className={isModal ? 'modal-image' : 'image-item'}
          onError={() => setError(`Image failed to load: ${cleanUrl}`)}
        />
      );
    } else if (ext === 'pdf') {
      return (
        <iframe
          src={`${cleanUrl}#view=FitH&toolbar=1&navpanes=1`}
          className={isModal ? 'modal-pdf' : 'pdf-item'}
          title="PDF Preview"
          onError={() => setError(`PDF failed to load: ${cleanUrl}`)}
          onLoad={() => {
            console.log(`PDF loaded successfully: ${cleanUrl}`);
            setError(null);
          }}
        >
          <p>
            PDF preview not available.{' '}
            <a href={cleanUrl} target="_blank" rel="noopener noreferrer">
              Open PDF
            </a>
          </p>
        </iframe>
      );
    } else if (['mp3', 'wav'].includes(ext)) {
      return (
        <audio
          src={cleanUrl}
          controls
          className={isModal ? 'modal-audio' : 'audio-item'}
          onError={() => setError(`Audio failed to load: ${cleanUrl}`)}
        />
      );
    } else if (['txt', 'md', 'json', 'xml', 'css', 'js', 'py', 'java', 'cpp', 'c', 'php', 'html'].includes(ext)) {
      return (
        <div className={isModal ? 'modal-text-preview' : 'text-preview'}>
          <div className="file-icon">{getFileIcon(ext)}</div>
          <div className="file-type">Text/Code File</div>
          <div className="file-extension">{ext.toUpperCase()}</div>
        </div>
      );
    } else if (['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx'].includes(ext)) {
      return (
        <div className={isModal ? 'modal-office-preview' : 'office-preview'}>
          <div className="file-icon">{getFileIcon(ext)}</div>
          <div className="file-type">Office Document</div>
          <div className="file-extension">{ext.toUpperCase()}</div>
        </div>
      );
    } else if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) {
      return (
        <div className={isModal ? 'modal-archive-preview' : 'archive-preview'}>
          <div className="file-icon">{getFileIcon(ext)}</div>
          <div className="file-type">Archive</div>
          <div className="file-extension">{ext.toUpperCase()}</div>
        </div>
      );
    } else {
      return (
        <div className={isModal ? 'modal-generic-preview' : 'generic-preview'}>
          <div className="file-icon">{getFileIcon(ext)}</div>
          <div className="file-type">File</div>
          <div className="file-extension">{ext.toUpperCase()}</div>
        </div>
      );
    }
  };



  return (
    <main className="video-list">
      {error && <div className="error-message">{error}</div>}

      {filteredVideos.map((video) => {
        const url = video.directory;
        const ext = getExtension(video.directory);
        const preview = getPreview(url, ext);
        const filename = video.directory.split('/').pop();
        const cleanUrl = buildCleanUrl(url);

        console.log(`Rendering file: ${cleanUrl}, Extension: ${ext}`);

        return (
          <div className="video-card" key={video.directory}>
            {preview}
            <div className="content-container">
              <div className="actions">

                <a
                  href={cleanUrl}
                  download={filename}
                  className="download-button"
                  onClick={(e) => handleDownload(e, cleanUrl, filename, ext)}
                >
                  Download

                </a>
              </div>
              <div className="description">
                <button
                  className="view-button"
                  onClick={() => openModal(video)}
                  title="View in large popup"
                >
                  <BiFullscreen />
                </button>
                <button className='description-btn' onClick={() => onToggleHandle(video._id)}>
                  <span>
                    Description
                  </span>
                </button>
              </div>
            </div>
            {showId === video._id && (
              <p className="description-text">{video.description}</p>
            )}
          </div>
        );
      })}

      {/* Modal for large view */}
      {modalFile && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <button className="modal-close" onClick={closeModal}>
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <div className="modal-body">
              {getPreview(modalFile.directory, getExtension(modalFile.directory), true)}
            </div>
            <div className="modal-footer">
              <button
                className="modal-download-btn"
                onClick={(e) => handleDownload(
                  e,
                  buildCleanUrl(modalFile.directory),
                  modalFile.directory.split('/').pop(),
                  getExtension(modalFile.directory)
                )}
              >
                Download
              </button>
              {modalFile.description && (
                <div className="modal-description">
                  <strong>Description:</strong> {modalFile.description}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default VideoList;