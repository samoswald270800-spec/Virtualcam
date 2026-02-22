import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, MonitorUp } from 'lucide-react';

const Home = () => {
    const navigate = useNavigate();
    const [roomId, setRoomId] = useState('');

    const handleJoin = (e) => {
        e.preventDefault();
        if (roomId.trim()) {
            navigate(`/receive/${roomId.trim()}`);
        }
    };

    return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
            <div className="glass-panel animate-in" style={{ maxWidth: '500px', width: '100%', textAlign: 'center' }}>
                <h1 style={{ background: 'linear-gradient(to right, #ffffff, #888888)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    Virtual Cam
                </h1>
                <p style={{ marginBottom: '2rem' }}>
                    Stream your camera directly to OBS seamlessly. Peer-to-peer, ultra-low latency.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <button
                        className="btn"
                        onClick={() => navigate('/host')}
                        style={{ padding: '1.25rem', fontSize: '1.1rem' }}
                    >
                        <Camera size={24} />
                        Share Your Camera
                    </button>

                    <div style={{ display: 'flex', alignItems: 'center', margin: '1rem 0', color: 'var(--text-secondary)' }}>
                        <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }} />
                        <span style={{ margin: '0 1rem', fontSize: '0.9rem' }}>OR RECEIVE</span>
                        <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }} />
                    </div>

                    <form onSubmit={handleJoin} style={{ display: 'flex', gap: '0.5rem' }}>
                        <input
                            type="text"
                            placeholder="Enter Room ID"
                            value={roomId}
                            onChange={(e) => setRoomId(e.target.value)}
                            style={{
                                flex: 1,
                                padding: '1rem',
                                borderRadius: 'var(--radius-md)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                background: 'rgba(0,0,0,0.5)',
                                color: 'white',
                                fontSize: '1rem',
                                outline: 'none',
                            }}
                        />
                        <button type="submit" className="btn btn-secondary" disabled={!roomId.trim()}>
                            <MonitorUp size={20} />
                            Connect
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Home;
