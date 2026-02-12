import { useEffect, useState } from 'react';
import { 
  View, Text, StyleSheet, ActivityIndicator,
  Alert, Image, TextInput, ScrollView
} from 'react-native';
import {Card, Appbar} from 'react-native-paper';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage'; 
import { SafeAreaView } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const Index = () => {
  const navigation = useNavigation();
  const [usuario, setUsuario] = useState(null);
  const [cursos, setCursos] = useState([]);
  const [cursosFiltrados, setCursosFiltrados] = useState([]);
  const [pesquisa, setPesquisa] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [logado, setLogado] = useState(false);

  useEffect(() => {
    const verificarLogin = async () => {
      const token = await AsyncStorage.getItem('token');
      const expiraEm = await AsyncStorage.getItem('expira_em');

      if (!token) {
        navigation.replace('Login');
        return;
      }

      const agora = Math.floor(Date.now() / 1000);
      if (expiraEm && agora >= Number(expiraEm)) {
        await AsyncStorage.multiRemove(['token', 'expira_em']);
        Alert.alert('Sessão expirada', 'Faça login novamente.');
        navigation.replace('Login');
        return;
      }
      setLogado(true);
    };
    verificarLogin();
  }, [navigation]);

  useEffect(() => {
    const buscarUsuario = async () => {
      const token = await AsyncStorage.getItem('token');
      const url = 'https://back-cursos.vercel.app/usuario/perfil';

      const resposta = await axios.get(url, {
        headers: { 
          Authorization: `Bearer ${token}` 
        }
      });

      if (resposta.status == 200) {
        setUsuario(resposta.data);
      }
    } 
    buscarUsuario();
  }, []);

  useEffect(() => {
    if (!logado) return;
    const carregarCursos = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        const resposta = await axios.get('https://back-cursos.vercel.app/cursos', {
          headers: { 
            Authorization: `Bearer ${token}` 
          },
        });
        setCursos(resposta.data);
      } 
      catch (erro) {
        Alert.alert('Erro ao carregar cursos', erro.message);
      } 
      finally {
        setCarregando(false);
      }
    }
    carregarCursos();
  }, [logado]);

  useEffect(() => {
    if (pesquisa.trim() === '') {
      setCursosFiltrados(cursos);
    } 
    else {
      const filtrados = cursos.filter((curso) =>
        curso.titulo.toLowerCase().includes(pesquisa.toLowerCase())
      );
      setCursosFiltrados(filtrados);
    }
  }, [pesquisa, cursos]);

  const abrirDetalhesCurso = (curso) => {
    navigation.navigate('Detalhes Curso', { curso });
  };

  const abrirCriarCurso = () => {
    navigation.navigate('Criar Curso');
  };

  const abrirExclusaoGeral = () => {
    navigation.navigate('Exclusao Geral');
  };

  const abrirMeuPerfil = () => {
    navigation.navigate('Meu Perfil');
  };

  const logout = async () => {
    Alert.alert(
      'Confirmar saída',
      'Tem certeza que deseja sair da sua conta?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.multiRemove(['token', 'expira_em']);
              navigation.replace('Login');
            } 
            catch (erro) {
              Alert.alert('Erro', 'Não foi possível encerrar a sessão.');
            }
          },
        },
      ]
    );
  };

  if (carregando) {
    return (
      <View style={estilos.carregando}>
        <ActivityIndicator size="large" color="#1E90FF" />
        <Text style={{ color: '#fff', marginTop: 10 }}>Carregando cursos...</Text>
      </View>
    );
  }

  const renderizarCursos = () => {
    if (cursosFiltrados.length === 0) {
      return <Text style={estilos.mensagemVazia}>Nenhum curso encontrado.</Text>;
    }

    return cursosFiltrados.map((item) => (
      <Card
        key={item._id}
        style={estilos.card}
        onPress={() => abrirDetalhesCurso(item)}
        mode="elevated"
      >
        <Image source={{ uri: item.imagens[0] }} style={estilos.imagem} />
        <Card.Content style={estilos.info}>
          <Text style={estilos.titulo}>{item.titulo}</Text>
          <Text style={estilos.descricao}>{item.descricao}</Text>
        </Card.Content>
      </Card>
    ));
  };

  return (
    <View style={estilos.container}>
      <View style={estilos.cabecalho}>
        <Text style={estilos.texto}>Bem-vindo, {usuario?.nome || 'Usuário'}!</Text>
        <TextInput
          style={estilos.input}
          placeholder="Pesquisar cursos..."
          placeholderTextColor="#999"
          value={pesquisa}
          onChangeText={setPesquisa}
        />
      </View>

      <ScrollView contentContainerStyle={estilos.scrollContainer} showsVerticalScrollIndicator={false}>
        {renderizarCursos()}
      </ScrollView>
      <SafeAreaView>
        <Appbar style={estilos.appBar}>
          <View style={estilos.botao}>
            <Appbar.Action icon="plus-circle-outline" color="#fff" onPress={abrirCriarCurso} />
            <Text style={estilos.label}>Novo Curso</Text>
          </View>

          <View style={estilos.botao}>
            <Appbar.Action icon="lock-outline" color="#fff" onPress={abrirExclusaoGeral} />
            <Text style={estilos.label}>Segurança</Text>
          </View>

          <View style={estilos.botao}>
            <Appbar.Action icon="account-outline" color="#fff" onPress={abrirMeuPerfil} />
            <Text style={estilos.label}>Perfil</Text>
          </View>

          <View style={estilos.botao}>
            <Appbar.Action icon="logout" color="#fff" onPress={logout} />
            <Text style={estilos.label}>Logout</Text>
          </View>
        </Appbar>
      </SafeAreaView>
    </View>
  );
};

const estilos = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    padding: 10,
  },
  card: {
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    marginVertical: 10,
    overflow: 'hidden',
    elevation: 4,
  },
  imagem: {
    width: '100%',
    height: 300,
  },
  info: {
    paddingTop: 10,
  },
  titulo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  descricao: {
    marginTop: 5,
    color: '#fff',
  },
  carregando: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#121212'
  },
  input: {
    backgroundColor: '#1e1e1e',
    color: '#fff',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 15,
    marginTop: 25,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#333',
  },
  scrollContainer: {
    paddingBottom: 80,
  },
  appBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    height: 60,
    backgroundColor: '#121212',
    borderTopWidth: 0.5,
    borderTopColor: '#333',
  },
  botao: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    color: '#fff',
    fontSize: 12,
  },
  cabecalho: {
    marginTop: 15,
    marginBottom: 15,
  },
  texto: {
    color: '#fff',
    fontSize: 20,
    textAlign: 'center'
  },
  mensagemVazia: {
    color: '#bbb',
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
  },
});

export default Index