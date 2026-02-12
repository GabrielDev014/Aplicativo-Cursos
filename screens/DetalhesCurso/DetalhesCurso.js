import { 
  View, Image, TouchableOpacity, Alert, Text,
  ScrollView, StyleSheet, Dimensions 
} from 'react-native';
import { Card } from 'react-native-paper';
import Carousel from 'react-native-reanimated-carousel';
import { useState, useEffect } from 'react';
const { width } = Dimensions.get('window');
import axios from 'axios'
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const DetalhesCurso = ({ route }) => {
  const navigation = useNavigation();
  const { curso } = route.params;
  const [indexImagem, setIndexImagem] = useState(0);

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

  const renderizarAulas = curso.aulas.map((aula, index) => {
    return (
      <Card key={index} style={estilos.cardAula} mode="elevated">
        <Card.Content>
          <Text style={estilos.numeroAula}>Aula #{aula.numero}</Text>
          <Text style={estilos.tituloAula}>{aula.titulo}</Text>
          <Text style={estilos.descricaoAula}>{aula.descricao}</Text>
          <Text style={estilos.tempoAula}>Tempo: {aula.tempo}</Text>
        </Card.Content>
      </Card>
    );
  });

  const abrirEditarCurso = (curso) => {
    navigation.navigate('Editar Curso', { curso });
  };

  const removerCurso = async () => {
    Alert.alert(
      'Confirmar exclusão',
      'Tem certeza que deseja excluir este curso?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Sim, excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('token');
              const url = `https://back-cursos.vercel.app/cursos/${curso._id}`;

              const resposta = await axios.delete(url, {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              });

              if (resposta.status == 200) {
                Alert.alert('Sucesso', 'Curso deletado com sucesso!');
                navigation.replace('Index');
              }
            } 
            catch (erro) {
              if (erro.response && erro.response.status == 401) {
                await AsyncStorage.multiRemove(['token', 'expira_em']);
                Alert.alert('Sessão expirada', 'Faça login novamente.');
                navigation.replace('Login');
              } 
              else if (erro.response && erro.response.status == 404) {
                Alert.alert('Erro', 'Curso não encontrado.');
              } 
              else {
                Alert.alert('Erro', 'Ocorreu um problema ao remover o curso.');
              }
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={estilos.safeArea}>
      <ScrollView style={estilos.container} showsVerticalScrollIndicator={false}>
        <View style={estilos.carouselContainer}>
          <Carousel
            width={width - 42}
            height={200}
            data={curso.imagens}
            scrollAnimationDuration={200}
            onSnapToItem={(index) => setIndexImagem(index)}
            renderItem={({ item }) => (
              <Image source={{ uri: item }} style={estilos.imagemCurso} />
            )}
            loop={false}
          />

          <View style={estilos.indicadores}>
            {curso.imagens.map((_, i) => (
              <View
                key={i}
                style={[
                  estilos.bolinha,
                  { opacity: i === indexImagem ? 1 : 0.3 },
                ]}
              />
            ))}
          </View>
        </View>

        <Text style={estilos.tituloCurso}>{curso.titulo}</Text>
        <Text style={estilos.descricaoCurso}>{curso.descricao}</Text>

        <TouchableOpacity style={estilos.botaoEditar} onPress={() => abrirEditarCurso(curso)}>
          <Text style={estilos.textoBotao}>Editar Curso</Text>
        </TouchableOpacity>

        <TouchableOpacity style={estilos.botaoRemover} onPress={removerCurso}>
          <Text style={estilos.textoBotao}>Remover Curso</Text>
        </TouchableOpacity>

        <Text style={estilos.subtitulo}>Aulas</Text>
        {renderizarAulas}

      </ScrollView>
    </SafeAreaView>
  );
};

const estilos = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#121212',
  },
  container: {
    flex: 1,
    padding: 16,
  },
  carouselContainer: {
    width: '100%',
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagemCurso: {
    width: width - 42,
    height: 200,
    borderRadius: 10,
  },
  indicadores: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: -7,
    alignSelf: 'center',
  },
  bolinha: {
    height: 8,
    width: 8,
    backgroundColor: '#1E90FF',
    margin: 4,
    borderRadius: 4,
  },
  tituloCurso: {
    fontSize: 24,
    color: 'white',
    fontWeight: 'bold',
    marginTop: 16,
  },
  descricaoCurso: {
    color: '#ddd',
    marginTop: 8,
    fontSize: 16,
  },
  botaoEditar: {
    backgroundColor: '#1E90FF',
    padding: 12,
    borderRadius: 8,
    marginTop: 20,
    alignItems: 'center',
  },
  botaoRemover: {
    backgroundColor: '#E3170D',
    padding: 12,
    borderRadius: 8,
    marginTop: 20,
    alignItems: 'center',
  },
  textoBotao: {
    color: 'white',
    fontWeight: 'bold',
  },
  subtitulo: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 30,
  },
  cardAula: {
    backgroundColor: '#1c1c1c',
    marginTop: 12,
    borderRadius: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 3,
    overflow: 'hidden',
  },
  numeroAula: {
    color: '#00BFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  tituloAula: {
    color: '#fff',
    fontSize: 16,
    marginTop: 6,
    fontWeight: '600',
  },
  descricaoAula: {
    color: '#ccc',
    marginTop: 6,
    fontSize: 14,
    lineHeight: 20,
  },
  tempoAula: {
    color: '#999',
    marginTop: 8,
    fontSize: 13,
  },
});

export default DetalhesCurso;
