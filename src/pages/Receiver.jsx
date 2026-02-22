import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Peer } from 'peerjs';

const Receiver = () => {
    const { roomId } = useParams();
    const videoRef = useRef(null);
    const peerRef = useRef(null);
    const [error, setError] = useState('');
    const [status, setStatus] = useState('Connecting...');

    useEffect(() => {
        // Add class for OBS fullscreen CSS overrides
        document.body.parentElement.className = 'is-receiver';

        if (!roomId) {
            setError('No Room ID provided');
            return;
        }

        const initPeer = () => {
            // Create peer without a specific ID, let server assign one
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

            peer.on('open', () => {
                setStatus(`Connecting to Host: ${roomId}...`);

                // Request host to call us via data connection
                const conn = peer.connect(roomId);
                conn.on('open', () => {
                    conn.send('REQUEST_STREAM');
                });

                // When the host calls back, answer it to receive their stream
                peer.on('call', (call) => {
                    call.answer(); // Answer without sending a local stream

                    call.on('stream', (remoteStream) => {
                        setStatus('');
                        if (videoRef.current) {
                            videoRef.current.srcObject = remoteStream;
                        }
                    });

                    call.on('error', (err) => {
                        console.error(err);
                        setError('Error connecting to stream.');
                    });

                    call.on('close', () => {
                        setError('Stream ended by host.');
                        if (videoRef.current) {
                            videoRef.current.srcObject = null;
                        }
                    });
                });
            });

            peer.on('error', (err) => {
                console.error(err);
                setError(`Failed to connect: ${err.type}`);
            });
        };

        initPeer();

        return () => {
            document.body.parentElement.className = '';
            if (peerRef.current) {
                peerRef.current.destroy();
            }
        };
    }, [roomId]);

    return (
        <div style={{ width: '100vw', height: '100vh', background: '#000', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>

            {(status || error) && (
                <div style={{ position: 'absolute', zIndex: 10, background: 'rgba(0,0,0,0.8)', padding: '2rem', borderRadius: 'var(--radius-lg)', color: error ? '#FF453A' : 'white', textAlign: 'center', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <h3 style={{ marginBottom: '0.5rem' }}>{error ? 'Connection Failed' : 'Virtual Cam Receiver'}</h3>
                    <p style={{ color: error ? 'inherit' : 'var(--text-secondary)' }}>{error || status}</p>
                </div>
            )}

            {/* Fullscreen Video for OBS */}
            <video
                ref={videoRef}
                autoPlay
                playsInline
                // We do *not* mute here, because OBS needs to capture the audio!
                style={{ width: '100%', height: '100%', objectFit: 'contain' }} // contain prevents cropping
            />
        </div>
    );
};

export default Receiver;
