import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Button,
  StyleSheet,
  ScrollView,
  Alert,
} from "react-native";
import TcpSocket from "react-native-tcp-socket";
import NetworkInfo from "react-native-network-info";
import { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "../App";
import Socket from "react-native-tcp-socket/lib/types/Socket";
import Server from "react-native-tcp-socket/lib/types/Server";
import { Jogador } from "../game/Academia";
import { useHostSockets } from "../contexts/SocketContext";
import { TipoMensagem } from "../actions/TipoMensagem";

type Props = {
  navigation: StackNavigationProp<RootStackParamList, "Server">;
};

export default function ServerScreen({ navigation }: Props) {
  const [server, setServer] = useState<Server | null>(null);
  const [ip, setIp] = useState<string | null>("");
  const [jogadores, setJogadores] = useState<Jogador[]>([]);

  // Dentro do componente
  const { addSocket, removeSocket, sockets, getSocket, clearSockets } = useHostSockets();

  useEffect(() => {
    // Pega o IP local
    NetworkInfo.NetworkInfo.getIPAddress().then((response: string | null) =>
      setIp(response)
    );

    // Cria o servidor TCP
    const srv = TcpSocket.createServer((socket) => {

      socket.on("data", (data) => {
        const json = JSON.parse(data.toString());

        if (json["tipoMensagem"] == TipoMensagem.NOVO_JOGADOR) {
          const novoJogador: Jogador = {
            id: json["id"],
            nome: json["nome"]
          };

          addSocket(novoJogador.nome, socket);
          setJogadores((prev) => [...prev, novoJogador]);
        }
      });

      socket.on("error", (error) => {
        console.error("Erro no socket cliente:", error);
      });

      socket.on("close", (close) => {
        const json = JSON.parse(close.toString());
        if (json["tipoMensagem"] === TipoMensagem.JOGADOR_DESCONECTADO) {
          const nickname: string = json["id"];

          removeSocket(nickname);
          setJogadores((prev) =>
            prev.filter((j) => j.nome !== nickname)
          );
        }

        console.log("Cliente desconectou");
      });
    });

    srv.listen({ port: 12345, host: "0.0.0.0" }, () => {
      console.log("Servidor escutando na porta 12345");
    });

    setServer(srv);

    return () => {
      console.log("Fechando servidor");
      srv.close();
      clearSockets();
      setJogadores([]);
    };
  }, []);

  const handleStartGame = () => {
    if (jogadores.length === 0) {
      Alert.alert(
        "Sem jogadores!",
        "Conecte pelo menos um cliente antes de iniciar o jogo."
      );
      return;
    }

    sockets.forEach((socket: Socket) => {
      socket.write(JSON.stringify({ tipoMensagem: TipoMensagem.JOGO_INICIADO }));
    });

    navigation.navigate("Game", {
      jogadores
    });

    Alert.alert("Jogo iniciado!", "Todos os clientes receberam a notificação.");
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Servidor Ativo</Text>
      <Text>IP do Host: {ip}</Text>
      <Text style={styles.subtitle}>Porta: 12345</Text>

      <Text style={styles.subtitle}>Jogadores Conectados:</Text>
      {jogadores.length === 0 ? (
        <Text>Nenhum cliente ainda.</Text>
      ) : (
        jogadores.map((client, index) => (
          <Text key={index}>
            Cliente {index + 1}: {client.nome}
          </Text>
        ))
      )}

      <View style={styles.buttonContainer}>
        <Button title="Iniciar Jogo" onPress={handleStartGame} />
      </View>

      <View style={styles.buttonContainer}>
        <Button
          title="Voltar ao Menu"
          color="red"
          onPress={() => navigation.navigate("Home")}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, alignItems: "center" },
  title: { fontSize: 24, marginBottom: 20 },
  subtitle: { fontSize: 18, marginTop: 20, marginBottom: 10 },
  buttonContainer: { marginTop: 20, width: "80%" },
});
