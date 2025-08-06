import React, { use, useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Alert } from 'react-native';
import { Button, Card } from 'react-native-paper';
import { Academia, Jogador, PalavraAcademia } from '../game/Academia';
import { useHostSockets } from '../contexts/SocketContext';
import { TipoMensagem } from '../actions/TipoMensagem';
import Server from "react-native-tcp-socket/lib/types/Server";

type Props = {
  route: any;
  navigation: any;
};

type RespostaJogador = {
  jogador: string;
  significado: string;
};

export default function GameScreen({ route, navigation }: Props) {
  // Recebe parâmetros da navegação
  let { jogadores } = route.params as {
    jogadores: Jogador[];
  };

  const jogo = new Academia(jogadores);

  let indexMediador = 0;
  let mediadorId: string | null = null;
  let rodada = 1;

  
  // const [indexMediador, setIndexMediador] = useState<number>(0);
  const [palavraAtual, setPalavraAtual] = useState<PalavraAcademia | null>(null);
  // const [mediadorId, setMediadorId] = useState<string | null>(null);
  // const [rodada, setRodada] = useState<number>(1);
  const { sockets, getSocket } = useHostSockets();
  const [respostas, setRespostas] = useState<RespostaJogador[]>([]);

  useEffect(() => {
    // Define o primeiro mediador automaticamente
    if (!mediadorId && jogadores.length > 0) {
      iniciar();
    }

    sockets.forEach(socket => {
      socket.removeAllListeners('data');

      socket.on('data', (data) => {
        const json = JSON.parse(data.toString());
        handleMessage(json);
      });
    });
  }, []);

  const iniciar = () => {
    mediadorId = jogadores[indexMediador].id;
    indexMediador = (indexMediador + 1) % jogadores.length;

    enviarMensagemMediadorDefinido(mediadorId);
  }



  
  const handleMessage = (json: any): void => {
    console.log(json)

    if (json.tipoMensagem === TipoMensagem.NOVA_RODADA) {
      iniciarNovaRodada();
    }

    if (json.tipoMensagem == TipoMensagem.ENVIAR_RESPOSTA) {
      enviarRespostaParaMediador(json.significado, json.jogadorId);
    }

    if (json.tipoMensagem == TipoMensagem.FINALIZAR_RODADA) {
      iniciar();
    }
  }

  const enviarRespostaParaMediador = (resposta: string, jogador: string) => {
    if (!mediadorId) {
      Alert.alert('Erro', 'Nenhum mediador selecionado.');
      return ;
    }

    getSocket(mediadorId)?.write(
      JSON.stringify({
        tipoMensagem: TipoMensagem.RECEBER_PALAVRA,
        resposta,
        jogador
      })
    );
  }

  const mockEnviarResposta = () => {
    enviarRespostaParaMediador('Significado mock', 'Jogador Mock');
  }



  const enviarMensagemMediadorDefinido = (nickname: string) => {
    sockets.forEach(socket => {
      socket.write(JSON.stringify({
        tipoMensagem: TipoMensagem.NOVO_MEDIADOR,
        idMediador: nickname,
      }))
    })
  }

  const iniciarNovaRodada = () => {
    console.log(mediadorId)
    if (!mediadorId) {
      Alert.alert('Erro', 'Nenhum mediador selecionado.');
      return;
    }

    const novaPalavra = jogo.sortearPalavra();
    setPalavraAtual(novaPalavra);
    rodada++;

    console.log(novaPalavra)

    // Enviar para todos os jogadores
    sockets.forEach(socket => {
      try {
        socket.write(
          JSON.stringify({
            tipoMensagem: TipoMensagem.NOVA_RODADA,
            rodada: rodada + 1,
            palavra: novaPalavra.palavra,
            significado: novaPalavra.significado,
            mediadorId
          })
        );
      } catch (e) {
        console.error('Erro ao enviar palavra:', e);
      }
    });

    // Alert.alert(
    //   'Rodada Iniciada',
    //   `Palavra "${novaPalavra.palavra}" foi enviada aos jogadores.`
    // );
  };

  const selecionarProximoMediador = () => {
    if (jogadores.length === 0) return;

    const idx = jogadores.findIndex(j => j.id === mediadorId);
    const proximoIdx = (idx + 1) % jogadores.length;
    const proximoId = jogadores[proximoIdx].id;

    mediadorId = proximoId;
    Alert.alert(
      'Novo Mediador',
      `Agora é o turno de ${jogadores[proximoIdx].nome}`
    );
  };

  const encerrarPartida = () => {
    sockets.forEach(socket => {
      try {
        socket.write(JSON.stringify({ tipo: 'fimDeJogo' }));
        socket.destroy();
      } catch (e) {
        console.error('Erro ao encerrar socket:', e);
      }
    });

    navigation.navigate('HostLobby');
  };

  return (
    <View style={styles.container}>
      {/* <Button
        mode="contained"
        style={styles.button}
        onPress={mockEnviarResposta}
      >
        Iniciar Nova Rodada
      </Button> */}


      {/* <Text style={styles.titulo}>🏛️ Academia - Host</Text>
      <Text style={styles.subtitulo}>Rodada: {rodada}</Text>

      {mediadorId && (
        <Text style={styles.mediador}>
          👑 Mediador Atual:{' '}
          {jogadores.find(j => j.id === mediadorId)?.nome ?? 'Desconhecido'}
        </Text>
      )}

      {palavraAtual && (
        <Card style={styles.card}>
          <Card.Title title="Palavra Sorteada" />
          <Card.Content>
            <Text style={styles.palavra}>{palavraAtual.palavra}</Text>
            <Text style={styles.significado}>
              Significado (apenas para o Host): {palavraAtual.significado}
            </Text>
          </Card.Content>
        </Card>
      )}

      <Button
        mode="contained"
        style={styles.button}
        onPress={iniciarNovaRodada}
      >
        Iniciar Nova Rodada
      </Button>

      <Button
        mode="contained"
        style={styles.button}
        onPress={selecionarProximoMediador}
      >
        Passar para Próximo Mediador
      </Button>

      <Text style={styles.listaTitulo}>Jogadores Conectados:</Text>
      <FlatList
        data={jogadores}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <Text style={styles.jogador}>
            {item.nome} {item.id === mediadorId ? '👑' : ''}
          </Text>
        )}
      />

      <Button
        mode="outlined"
        style={styles.encerrar}
        onPress={encerrarPartida}
        color="red"
      >
        Encerrar Partida
      </Button> */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fafafa'
  },
  titulo: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center'
  },
  subtitulo: {
    fontSize: 18,
    marginBottom: 12,
    textAlign: 'center'
  },
  mediador: {
    fontSize: 16,
    marginVertical: 8,
    textAlign: 'center'
  },
  card: {
    marginVertical: 10,
    backgroundColor: '#fff'
  },
  palavra: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 6
  },
  significado: {
    fontSize: 16,
    color: '#555'
  },
  button: {
    marginVertical: 6
  },
  listaTitulo: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: 'bold'
  },
  jogador: {
    fontSize: 16,
    marginVertical: 2
  },
  encerrar: {
    marginTop: 20,
    borderColor: 'red',
    borderWidth: 1
  }
});
