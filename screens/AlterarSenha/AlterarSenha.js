import { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { useNavigation } from '@react-navigation/native';

const AlterarSenha = () => {
  const navigation = useNavigation();
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');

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
    };

    verificarLogin();
  }, [navigation]);

  const alterarSenha = async () => {
    if (!senhaAtual.trim() || !novaSenha.trim()) {
      Alert.alert('Erro', 'Preencha todos os campos.');
      return;
    }

    try {
      const token = await AsyncStorage.getItem('token');
      const expiraEm = await AsyncStorage.getItem('expira_em');
      const agora = Math.floor(Date.now() / 1000);

      if (expiraEm && agora >= Number(expiraEm)) {
        await AsyncStorage.multiRemove(['token', 'expira_em']);
        Alert.alert('Sessão expirada', 'Faça login novamente.');
        navigation.replace('Login');
        return;
      }

      const url = 'https://back-cursos.vercel.app/usuario/alterar-senha';

      const resposta = await axios.put(url, { senhaAtual, novaSenha }, { 
        headers: { 
          Authorization: `Bearer ${token}` 
        }}
      );

      if (resposta.status == 200) {
        Alert.alert('Sucesso', resposta.data.msg);
        setSenhaAtual('');
        setNovaSenha('');

        await AsyncStorage.multiRemove(['token', 'expira_em']);
        navigation.replace('Login');
      }
    } 
    catch (erro) {
      if (erro.response) {
        if (erro.response.status == 401) {
          Alert.alert('Erro', 'Senha atual incorreta.');
        } 
        else if (erro.response.status == 500) {
          Alert.alert('Erro', 'Erro ao alterar senha. Tente novamente.');
        } 
        else {
          Alert.alert('Erro', 'Ocorreu um erro inesperado.');
        }
      }
    }
  };

  return (
    <View style={estilos.container}>
      <Text style={estilos.titulo}>Alterar Senha</Text>

      <Text style={estilos.label}>Senha Atual</Text>
      <TextInput
        style={estilos.input}
        value={senhaAtual}
        onChangeText={setSenhaAtual}
        placeholder="Digite sua senha atual"
        placeholderTextColor="#888"
        secureTextEntry
      />

      <Text style={estilos.label}>Nova Senha</Text>
      <TextInput
        style={estilos.input}
        value={novaSenha}
        onChangeText={setNovaSenha}
        placeholder="Digite a nova senha"
        placeholderTextColor="#888"
        secureTextEntry
      />

      <TouchableOpacity 
        style={estilos.botao}
        onPress={alterarSenha}
      >
        <Text style={estilos.textoBotao}>Alterar Senha</Text>
      </TouchableOpacity>
    </View>
  );
};

const estilos = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    paddingHorizontal: 20,
    paddingTop: 40,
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
});

export default AlterarSenha;
