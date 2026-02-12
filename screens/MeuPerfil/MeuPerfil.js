import { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { useNavigation } from '@react-navigation/native';

const MeuPerfil = () => {
  const navigation = useNavigation();
  const [usuario, setUsuario] = useState('');
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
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
    if (!logado) return;
    const carregarPerfil = async () => {
      try {
        const token = await AsyncStorage.getItem('token');

        const resposta = await axios.get('https://back-cursos.vercel.app/usuario/perfil', {
          headers: { Authorization: `Bearer ${token}` }
        });

        const dados = resposta.data;
        setUsuario(dados.usuario);
        setNome(dados.nome);
        setEmail(dados.email);
      } 
      catch (erro) {
        Alert.alert('Erro', 'Não foi possível carregar os dados do perfil.');
      } 
      finally {
        setCarregando(false);
      }
    };

    carregarPerfil();
  }, [logado]);

  const salvarAlteracoes = async () => {
    if (!nome.trim() || !email.trim()) {
      Alert.alert('Erro', 'Preencha todos os campos.');
      return;
    }

    try {
      const token = await AsyncStorage.getItem('token');
      const url = 'https://back-cursos.vercel.app/usuario/atualizar';

      const resposta = await axios.put(url, { nome, email }, { 
        headers: { Authorization: `Bearer ${token}` }
      });

      if (resposta.status == 200) {
        Alert.alert('Sucesso', resposta.data.msg);
        navigation.replace('Index');
      }
    } 
    catch (erro) {
      if (erro.response && erro.response.status == 401) {
        await AsyncStorage.multiRemove(['token', 'expira_em']);
        Alert.alert('Sessão expirada', 'Faça login novamente.');
        navigation.replace('Login');
      }
      else {
        Alert.alert('Erro', 'Não foi possível atualizar os dados.');
      }
    }
  };

  if (carregando) {
    return (
      <View style={estilos.containerCarregando}>
        <ActivityIndicator size="large" color="#1E90FF" />
        <Text style={estilos.textoCarregando}>Carregando perfil...</Text>
      </View>
    );
  }

  const abrirAlterarSenha = () => {
    navigation.navigate('Alterar Senha')
  }

  return (
    <View style={estilos.container}>
      <Text style={estilos.titulo}>Meu Perfil</Text>

      <Text style={estilos.label}>Usuário</Text>
      <TextInput
        style={[estilos.input, estilos.inputDesabilitado]}
        value={usuario}
        editable={false}
      />

      <Text style={estilos.label}>Nome</Text>
      <TextInput
        style={estilos.input}
        value={nome}
        onChangeText={setNome}
        placeholder="Digite seu nome"
        placeholderTextColor="#888"
      />

      <Text style={estilos.label}>E-mail</Text>
      <TextInput
        style={estilos.input}
        value={email}
        onChangeText={setEmail}
        placeholder="Digite seu e-mail"
        placeholderTextColor="#888"
        keyboardType="email-address"
      />

      <TouchableOpacity
        style={estilos.botao}
        onPress={salvarAlteracoes}
      >
        <Text style={estilos.textoBotao}>Salvar Alterações</Text>
      </TouchableOpacity>
      
      <View style={estilos.linhaAlterarSenha}>
        <Text style={estilos.textoNormal}>Deseja alterar sua senha?</Text>
        <TouchableOpacity onPress = {abrirAlterarSenha}>
          <Text style={estilos.linkAlterarSenha}> Clique aqui</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    paddingHorizontal: 20,
    paddingTop: 40,
  },
  containerCarregando: {
    flex: 1,
    backgroundColor: '#121212',
    justifyContent: 'center',
    alignItems: 'center',
  },
  textoCarregando: {
    color: '#fff',
    marginTop: 10,
    fontSize: 16,
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 30,
  },
  label: {
    color: '#ccc',
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 5,
    marginTop: 10,
  },
  input: {
    backgroundColor: '#1c1c1c',
    color: '#fff',
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  inputDesabilitado: {
    opacity: 0.6,
  },
  botao: {
    backgroundColor: '#1E90FF',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 30,
  },
  textoBotao: {
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold',
  },
  linhaAlterarSenha: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 15
  },
  textoNormal: {
    color: '#aaa',
    fontSize: 14,
  },
  linkAlterarSenha: {
    color: '#4E9FEC',
    fontWeight: 'bold',
    fontSize: 14,
  },
});

export default MeuPerfil;
