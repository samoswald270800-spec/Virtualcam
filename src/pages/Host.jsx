import React, { useEffect, useRef, useState } from 'react';
import { Peer } from 'peerjs';
import { Copy, Camera, CameraOff, Mic, MicOff, AlertCircle } from 'lucide-react';

const Host = () => {
    const [peerId, setPeerId] = useState('');
    const [error, setError] = useState('');
    const [isReady, setIsReady] = useState(false);
    const [stream, setStream] = useState(null);

    const videoRef = useRef(null);
    const peerRef = useRef(null);

    useEffect(() => {
        const initPeer = async () => {
            try {
                // Request media first - OPTIMIZED FOR LOWEST LATENCY
                const mediaStream = await navigator.mediaDevices.getUserMedia({
                    video: {
                        width: { ideal: 1280 },
                        height: { ideal: 720 },
                        facingMode: 'user',
                        frameRate: { ideal: 30, max: 60 }
                    },
                    audio: {
                        echoCancellation: false, // Disabling processing reduces latency
                        noiseSuppression: false,
                        autoGainControl: false
                    }
                });

                setStream(mediaStream);
                if (videoRef.current) {
                    videoRef.current.srcObject = mediaStream;
                }

                // Initialize PeerJS - Tuning for Speed
                const peer = new Peer({
                    debug: 2,
                    config: {
                        iceServers: [
                            { urls: 'stun:stun.l.google.com:19302' },
                            { urls: 'stun:stun1.l.google.com:19302' }
                        ]
                    }
                });
                peerRef.current = peer;

                peer.on('open', (id) => {
                    setPeerId(id);
                    setIsReady(true);
                });

                // Listen for receivers asking for the stream
                peer.on('connection', (conn) => {
                    conn.on('data', (data) => {
                        if (data === 'REQUEST_STREAM') {
                            console.log('Receiver requested stream. Calling:', conn.peer);
                            peer.call(conn.peer, mediaStream);
                        }
                    });
                });

                // Answer incoming calls automatically (fallback mechanism)
                peer.on('call', (call) => {
                    console.log('Incoming call from', call.peer);
                    call.answer(mediaStream);
                });

                peer.on('error', (err) => {
                    console.error(err);
                    setError('Failed to connect to signaling server.');
                });
            } catch (err) {
                console.error('Media error:', err);
                setError('Camera and Microphone permissions are required to host.');
            }
        };

        initPeer();

        return () => {
            if (stream) stream.getTracks().forEach(track => track.stop());
            if (peerRef.current) peerRef.current.destroy();
        };
    }, []);

    const receiverUrl = isReady ? `${window.location.origin}/receive/${peerId}` : '';

    const copyRoomId = () => {
        navigator.clipboard.writeText(receiverUrl || peerId);
    };

    return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '2rem', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '2rem' }}>
                <h2>Host Stream</h2>
                {isReady && (
                    <div className="glass-panel" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '1rem', borderRadius: '100px' }}>
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#34C759', boxShadow: '0 0 10px #34C759' }} />
                        <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>Live P2P</span>
                    </div>
                )}
            </header>

            {error && (
                <div style={{ background: 'rgba(255, 69, 58, 0.1)', border: '1px solid #FF453A', padding: '1rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem', color: '#FF453A' }}>
                    <AlertCircle size={20} />
                    {error}
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: '2rem', flex: 1 }}>
                <div className="stream-container animate-in">
                    <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted // Muted locally so host doesn't hear themselves
                        style={{ transform: 'scaleX(-1)' }} // Mirror local video
                    />
                </div>

                <div className="glass-panel animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', height: 'fit-content' }}>
                    <div>
                        <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>Receiver Link</h3>
                        <p style={{ fontSize: '0.9rem' }}>Share this link to connect to your stream.</p>
                    </div>

                    <div style={{ background: 'rgba(0,0,0,0.4)', padding: '1rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: '1px solid rgba(255,255,255,0.05)', overflow: 'hidden' }}>
                        <span style={{ fontFamily: 'monospace', fontSize: '1rem', color: isReady ? 'white' : 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginRight: '1rem' }}>
                            {isReady ? receiverUrl : 'Connecting...'}
                        </span>
                        <button
                            onClick={copyRoomId}
                            className="btn btn-secondary"
                            style={{ padding: '0.5rem', borderRadius: '8px', flexShrink: 0 }}
                            disabled={!isReady}
                            title="Copy Link"
                        >
                            <Copy size={18} />
                        </button>
                    </div>

                    <div style={{ marginTop: 'auto', display: 'flex', gap: '1rem' }}>
                        {/* Note: Disabling tracks logic goes here if requested later */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                            <Camera size={16} /> <Mic size={16} />
                            Streaming Active
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Host;
