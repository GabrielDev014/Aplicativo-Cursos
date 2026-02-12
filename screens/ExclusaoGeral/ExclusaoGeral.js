import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import axios from 'axios'
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useEffect} from 'react';

const ExclusaoGeral = () => {

  const navigation = useNavigation();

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

  const confirmarExclusao = async () => {
    Alert.alert(
      'Confirmar exclusão',
      'Deseja realmente excluir todos os seus cursos?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Sim, excluir todos', 
          style: 'destructive', 
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('token');
              const url = `https://back-cursos.vercel.app/cursos/deletar-todos`; 

              const resposta = await axios.delete(url, {
                headers: { 
                  Authorization: `Bearer ${token}` 
                }
              });

              if (resposta.status == 200) {
                Alert.alert('Sucesso', 'Cursos deletados com sucesso!');
                navigation.replace('Index');
              }
            } 
            catch (erro) {
              if (erro.response) {
                if (erro.response.status == 401) {
                  await AsyncStorage.multiRemove(['token', 'expira_em']);
                  Alert.alert('Sessão expirada', 'Faça login novamente.');
                  navigation.replace('Login');
                } 
                else if (erro.response.status == 500) {
                  Alert.alert('Erro', 'Erro ao deletar cursos.');
                } 
                else {
                  Alert.alert('Erro', 'Ocorreu um problema ao remover os cursos.');
                }
              } 
              else {
                Alert.alert('Erro', 'Falha na conexão com o servidor.');
              }
            }
          }
        }
      ]
    )
  };

  return (
    <ScrollView contentContainerStyle={estilos.container} showsVerticalScrollIndicator={false}>
      <View style={estilos.caixaAviso}>
        <Text style={estilos.titulo}>Atenção!</Text>
        <Text style={estilos.mensagem}> 
          Ao clicar no botão abaixo, todos os seus cursos serão removidos. Esta ação não pode ser desfeita.
        </Text>
      </View>

      <TouchableOpacity style={estilos.botaoExcluir} onPress={confirmarExclusao}>
        <Text style={estilos.textoBotao}>Excluir todos os cursos</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  caixaAviso: {
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    padding: 24,
    marginBottom: 30,
    width: '100%',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  titulo: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  mensagem: {
    color: '#EEE',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  botaoExcluir: {
    backgroundColor: '#E3170D',
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
  },
  textoBotao: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default ExclusaoGeral;
