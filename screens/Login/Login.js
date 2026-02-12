import {View, StyleSheet, Text, TouchableOpacity, TextInput, Alert} from 'react-native'
import axios from 'axios'
import {useState} from 'react'
import { useNavigation } from '@react-navigation/native'
import AsyncStorage from '@react-native-async-storage/async-storage'

const Login = () => {

  const navigation = useNavigation()
  const [usuario, setUsuario] = useState('')
  const [senha, setSenha] = useState('')

  const abrirTelaRegistrar = () => {
    navigation.navigate('Registrar')
  }

  const fazerLogin = async () => {
    if (!usuario || !senha) {
      Alert.alert('Atenção', 'Preencha usuário e senha!');
      return;
    }

    try {
      const url = 'https://back-cursos.vercel.app/usuario/login';
      const resposta = await axios.post(url, { usuario, senha });

      if (resposta.status == 200 && resposta.data.token) {
        
        await AsyncStorage.setItem('token', resposta.data.token);
        await AsyncStorage.setItem('expira_em', String(resposta.data.expires_at));

        navigation.replace("Index");
      }
    } 
    catch (erro) {
      if (erro.response && erro.response.status == 401) {
        Alert.alert('Erro', erro.response.data.erro || 'Usuário ou senha inválidos.');
      } else {
        Alert.alert('Erro', 'Não foi possível conectar ao servidor.');
      }
    }
  };

  return (
    <View style={estilos.container}>
      <Text style={estilos.titulo}>Login</Text>

      <TextInput
        style={estilos.input}
        placeholder="Usuário"
        placeholderTextColor="#aaa"
        value = {usuario}
        onChangeText = {setUsuario}
      />
      <TextInput
        style={estilos.input}
        placeholder="Senha"
        placeholderTextColor="#aaa"
        secureTextEntry
        value = {senha}
        onChangeText = {setSenha}
      />

      <TouchableOpacity style={estilos.botaoLogin} onPress = {fazerLogin}>
        <Text style={estilos.textoBotao}>Entrar</Text>
      </TouchableOpacity>

      <View style={estilos.linhaCadastrar}>
        <Text style={estilos.textoNormal}>Não possui conta?</Text>
        <TouchableOpacity onPress = {abrirTelaRegistrar}>
          <Text style={estilos.linkCadastrar}> Criar conta</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const estilos = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#121212',
    paddingHorizontal: 30,
  },
  titulo: {
    fontSize: 28,
    color: '#fff',
    fontWeight: 'bold',
    marginBottom: 40,
  },
  input: {
    width: '100%',
    backgroundColor: '#1e1e1e',
    color: '#fff',
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#333',
  },
  botaoLogin: {
    width: '100%',
    backgroundColor: '#4E9FEC',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 25,
    elevation: 2,
  },
  textoBotao: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  linhaCadastrar: {
    flexDirection: 'row',
  },
  textoNormal: {
    color: '#aaa',
    fontSize: 14,
  },
  linkCadastrar: {
    color: '#4E9FEC',
    fontWeight: 'bold',
    fontSize: 14,
  },
})

export default Login