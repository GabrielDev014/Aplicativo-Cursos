import { 
  View, ScrollView, Text, TextInput, StyleSheet, TouchableOpacity, 
  KeyboardAvoidingView, Platform, Image, Alert 
} from 'react-native';
import { useEffect, useState } from 'react';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useRoute, useNavigation } from '@react-navigation/native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const EditarCurso = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { curso } = route.params;

  const [titulo, setTitulo] = useState(curso.titulo);
  const [descricao, setDescricao] = useState(curso.descricao);
  const [imagens, setImagens] = useState(curso.imagens);
  const [aulas, setAulas] = useState(curso.aulas);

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
        await AsyncStorage.multiRemove(['token','expira_em']);
        Alert.alert('Sessão expirada', 'Faça login novamente.');
        navigation.replace('Login');
        return;
      }
    };

    verificarLogin();
  }, [navigation]);

  const salvarAlteracoes = async () => {
    try {
      if (!titulo.trim('') || !descricao.trim('')) {
        Alert.alert('Aviso', 'Título e descrição são obrigatórios.');
        return;
      }

      if (!imagens.length || imagens.some(img => !img.trim())) {
        Alert.alert('Aviso', 'Todas as imagens precisam ter uma URL válida.');
        return;
      }

      if (
        !aulas.length ||
        aulas.some(aula =>
          !aula.numero ||
          !aula.titulo.trim('') ||
          !aula.descricao.trim('') ||
          !aula.tempo.trim('')
        )
      ) {
        Alert.alert('Aviso', 'Preencha todos os campos de todas as aulas antes de salvar.');
        return;
      }
      const token = await AsyncStorage.getItem('token');

      const url = `https://back-cursos.vercel.app/cursos/${curso._id}`;

      const dados = {
        titulo,
        descricao,
        imagens,
        aulas: aulas.map(aula => ({
          numero: Number(aula.numero),
          titulo: aula.titulo,
          descricao: aula.descricao,
          tempo: aula.tempo,
          createdAt: aula.createdAt || new Date().toISOString()
        })),
        createdAt: curso.createdAt
      };

      const resposta = await axios.put(url, dados, {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });

      if (resposta.status == 200) {
        Alert.alert('Sucesso', 'Curso atualizado com sucesso!');
        navigation.replace('Index');
      }
    } 
    catch (erro) {
      if (erro.response && erro.response.status == 401) {
        await AsyncStorage.multiRemove(['token', 'expira_em']);
        Alert.alert('Sessão expirada', 'Faça login novamente.');
        navigation.replace('Login');
      }
      else if (erro.response.status == 404) {
        Alert.alert('Erro', 'Curso não encontrado.');
      } 
      else {
        Alert.alert('Erro', 'Ocorreu um problema ao atualizar o curso.');
      }
    }
  };

  const adicionarImagem = () => setImagens([...imagens, '']);

  const removerImagem = (indice) => {
    const listaAtualizada = imagens.filter((_, i) => i !== indice);
    setImagens(listaAtualizada);
  };

  const alterarImagem = (indice, novoValor) => {
    const listaAtualizada = [...imagens];
    listaAtualizada[indice] = novoValor;
    setImagens(listaAtualizada);
  };

  const adicionarAula = () => {
    const novaAula = { numero: '', titulo: '', descricao: '', tempo: '' };
    setAulas([...aulas, novaAula]);
  };

  const removerAula = (indice) => {
    const listaAtualizada = aulas.filter((_, i) => i !== indice);
    setAulas(listaAtualizada);
  };

  const alterarAula = (indice, campo, novoValor) => {
    const listaAtualizada = [...aulas];
    listaAtualizada[indice][campo] = novoValor;
    setAulas(listaAtualizada);
  };

  const renderizarImagens = () => {
    return imagens.map((imagem, i) => (
      <View key={i} style={{ marginBottom: 12 }}>
        <Image
          source={{ uri: imagem }}
          style={{ width: '100%', height: 160, borderRadius: 8, marginBottom: 8 }}
          resizeMode="cover"
        />
        <View style={estilos.linhaInput}>
          <TextInput
            style={[estilos.input, { flex: 1, marginBottom: 0 }]}
            placeholder={`Imagem ${i + 1} (URL)`}
            placeholderTextColor="#999"
            value={imagem}
            onChangeText={(texto) => alterarImagem(i, texto)}
          />
          {i > 0 && (
            <TouchableOpacity onPress={() => removerImagem(i)} style={{ marginLeft: 8 }}>
              <Icon name="delete" size={22} color="#ff5555" />
            </TouchableOpacity>
          )}
        </View>
      </View>
    ));
  };

  const renderizarAulas = () => {
    return aulas.map((aula, i) => (
      <View key={i} style={estilos.caixaAula}>
        <View style={estilos.linhaTituloAula}>
          <Text style={estilos.textoAula}>Aula {i + 1}</Text>
          {i > 0 && (
            <TouchableOpacity onPress={() => removerAula(i)}>
              <Icon name="delete" size={22} color="#ff5555" />
            </TouchableOpacity>
          )}
        </View>

        <TextInput
          style={estilos.input}
          placeholder="Número da aula"
          placeholderTextColor="#999"
          keyboardType="numeric"
          value={aula.numero.toString()}
          onChangeText={(texto) => alterarAula(i, 'numero', texto)}
        />

        <TextInput
          style={estilos.input}
          placeholder="Título"
          placeholderTextColor="#999"
          value={aula.titulo}
          onChangeText={(texto) => alterarAula(i, 'titulo', texto)}
        />

        <TextInput
          style={[estilos.input, { height: 80 }]}
          placeholder="Descrição"
          placeholderTextColor="#999"
          multiline
          value={aula.descricao}
          onChangeText={(texto) => alterarAula(i, 'descricao', texto)}
        />

        <TextInput
          style={estilos.input}
          placeholder="Tempo (ex: 15:00)"
          placeholderTextColor="#999"
          value={aula.tempo}
          onChangeText={(texto) => alterarAula(i, 'tempo', texto)}
        />
      </View>
    ));
  };
  
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={estilos.keyboardAvoidingContainer}
    >
      <View style={estilos.container}>
        <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
          <Text style={estilos.tituloPagina}>Editar Curso</Text>

          <TextInput
            style={estilos.input}
            placeholder="Título do curso"
            placeholderTextColor="#999"
            value={titulo}
            onChangeText={setTitulo}
          />

          <TextInput
            style={[estilos.input, { height: 80 }]}
            placeholder="Descrição do curso"
            placeholderTextColor="#999"
            multiline
            value={descricao}
            onChangeText={setDescricao}
          />

          <Text style={estilos.subtitulo}>Imagens</Text>
          {renderizarImagens()}
          <TouchableOpacity style={estilos.botaoSecundario} onPress={adicionarImagem}>
            <Icon name="add" size={20} color="white" />
            <Text style={estilos.textoBotao}>Adicionar Imagem</Text>
          </TouchableOpacity>

          <Text style={estilos.subtitulo}>Aulas</Text>
          {renderizarAulas()}
          <TouchableOpacity style={estilos.botaoSecundario} onPress={adicionarAula}>
            <Icon name="add" size={20} color="white" />
            <Text style={estilos.textoBotao}>Adicionar Aula</Text>
          </TouchableOpacity>
        </ScrollView>

        <TouchableOpacity
          style={estilos.botaoPrincipal}
          onPress={salvarAlteracoes}
        >
          <Text style={estilos.textoBotao}>Salvar Alterações</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const estilos = StyleSheet.create({
  keyboardAvoidingContainer: {
    flex: 1,
    backgroundColor: '#121212',
  },
  container: {
    flex: 1,
    padding: 16,
  },
  tituloPagina: {
    color: 'white',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  subtitulo: {
    color: '#fff',
    fontSize: 18,
    marginTop: 20,
    marginBottom: 10,
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#1e1e1e',
    color: 'white',
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  linhaInput: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  caixaAula: {
    backgroundColor: '#1a1a1a',
    borderRadius: 10,
    padding: 10,
    marginBottom: 15,
  },
  linhaTituloAula: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  textoAula: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  botaoSecundario: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#333',
    padding: 10,
    borderRadius: 8,
    marginVertical: 10,
  },
  botaoPrincipal: {
    backgroundColor: '#007bff',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 25,
  },
  textoBotao: {
    color: 'white',
    fontWeight: 'bold',
    marginLeft: 6,
  },
});

export default EditarCurso
