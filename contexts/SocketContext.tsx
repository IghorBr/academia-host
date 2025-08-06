import React, { createContext, useContext, useState } from 'react';
import Socket from 'react-native-tcp-socket/lib/types/Socket';

type SocketContextType = {
  sockets: Map<string, Socket>;
  addSocket: (nickname: string, socket: Socket) => void;
  removeSocket: (nickname: string) => void;
  getSocket: (nickname: string) => Socket | null;
  clearSockets: () => void;
};

const SocketContext = createContext<SocketContextType>({
  sockets: new Map<string, Socket>(),
  addSocket: () => {},
  removeSocket: () => {},
  getSocket: () => null,
  clearSockets: () => {},
});

export const useHostSockets = () => useContext(SocketContext);

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sockets, setSockets] = useState<Map<string, Socket>>(new Map<string, Socket>());

  const addSocket = (nickname: string, socket: Socket) => {
    setSockets(prev => {
      const newMap = new Map(prev);
      newMap.set(nickname, socket);
      return newMap;
    });
  };

  const removeSocket = (nickname: string) => {
    setSockets(prev => {
      const newMap = new Map(prev);
      newMap.delete(nickname);
      return newMap;
    });
  };

  const getSocket = (nickname: string): Socket | null => {
    return sockets.get(nickname) || null;
  };

  const clearSockets = () => {
    sockets.forEach((value: Socket, key: string) => {
      try {
        value.destroy();
      } catch (e) {
        console.warn('Erro ao destruir socket:', e);
      }
    });
    setSockets(new Map<string, Socket>());
  };

  return (
    <SocketContext.Provider value={{ sockets, addSocket, removeSocket, clearSockets, getSocket }}>
      {children}
    </SocketContext.Provider>
  );
};