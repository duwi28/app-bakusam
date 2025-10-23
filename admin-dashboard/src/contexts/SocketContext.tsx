import React, { createContext, useContext, useEffect, useState } from 'react';

interface SocketContextType {
  socket: any;
  isConnected: boolean;
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
});

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

interface SocketProviderProps {
  children: React.ReactNode;
}

export const SocketProvider: React.FC<SocketProviderProps> = ({ children }) => {
  const [socket, setSocket] = useState<any>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Mock socket for now
    const mockSocket = {
      on: (event: string, callback: Function) => {
        console.log(`Socket event: ${event}`);
      },
      off: (event: string) => {
        console.log(`Socket off: ${event}`);
      },
      emit: (event: string, data: any) => {
        console.log(`Socket emit: ${event}`, data);
      },
      close: () => {
        console.log('Socket closed');
      }
    };

    setSocket(mockSocket);
    setIsConnected(true);

    return () => {
      mockSocket.close();
    };
  }, []);

  return (
    <SocketContext.Provider value={{ socket, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
};