// src/components/VideoCard.js
import React from 'react';
import './Space.css'; // Component-specific CSS

function VideoCard({ video }) {
  return (
    <div className="video-card">
      <img src={video.thumbnail} alt={video.title} className="thumbnail" />
      <div className="video-info">
        <h3 className="title">{video.title}</h3>
        <p className="channel">{video.channel}</p>
        <p className="views">{video.views}</p>
      </div>
    </div>
  );
}

export default VideoCard;