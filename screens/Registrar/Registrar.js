import {View, StyleSheet, Text, TouchableOpacity, TextInput, Alert} from 'react-native'
import axios from 'axios'
import {useState} from 'react'
import { useNavigation } from '@react-navigation/native'

const Registrar = () => {
  const navigation = useNavigation()
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [usuario, setUsuario] = useState('')
  const [senha, setSenha] = useState('')

  const abrirTelaLogin = () => {
    navigation.navigate('Login')
  }

  const registrarUsuario = async () => {
  if (!nome.trim('') || !email.trim('') || !usuario.trim('') || !senha.trim('')) {
    Alert.alert('Atenção', 'Preencha todos os campos!')
    return
  }

  try {
    const url = 'https://back-cursos.vercel.app/usuario/registro'

    const resposta = await axios.post(url, { nome, email, usuario, senha })

    if (resposta.status == 200) {
      Alert.alert('Sucesso', resposta.data.msg)
      navigation.navigate('Login')
    }
  } 
  catch (erro) {
    if (erro.response) {
      const msgErro = erro.response.data.erro || erro.response.data.msg || 'Erro na requisição.'
      Alert.alert('Erro', msgErro)
    } 
    else {
      Alert.alert('Erro', 'Não foi possível conectar ao servidor.')
    }
  }
}

  return (
    <View style={estilos.container}>
      <Text style={estilos.titulo}>Cadastro</Text>

      <TextInput
        style={estilos.input}
        placeholder="Nome"
        placeholderTextColor="#aaa"
        value = {nome}
        onChangeText = {setNome}
      />
      <TextInput
        style={estilos.input}
        placeholder="E-mail"
        placeholderTextColor="#aaa"
        value = {email}
        onChangeText = {setEmail}
      />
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

      <TouchableOpacity style={estilos.botaoCadastrar} onPress = {registrarUsuario}>
        <Text style={estilos.textoBotao}>Cadastrar</Text>
      </TouchableOpacity>

      <View style={estilos.linhaLogin}>
        <Text style={estilos.textoNormal}>Já possui conta?</Text>
        <TouchableOpacity onPress = {abrirTelaLogin}>
          <Text style={estilos.linkLogin}> Login</Text>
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
  botaoCadastrar: {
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
  linhaLogin: {
    flexDirection: 'row',
  },
  textoNormal: {
    color: '#aaa',
    fontSize: 14,
  },
  linkLogin: {
    color: '#4E9FEC',
    fontWeight: 'bold',
    fontSize: 14,
  },
})

export default Registrar