import { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import Login from './screens/Login/Login.js';
import Registrar from './screens/Registrar/Registrar.js';
import MeuPerfil from './screens/MeuPerfil/MeuPerfil.js';
import AlterarSenha from './screens/AlterarSenha/AlterarSenha.js';
import Index from './screens/Index/Index.js';
import CriarCurso from './screens/CriarCurso/CriarCurso.js';
import DetalhesCurso from './screens/DetalhesCurso/DetalhesCurso.js';
import EditarCurso from './screens/EditarCurso/EditarCurso.js';
import ExclusaoGeral from './screens/ExclusaoGeral/ExclusaoGeral.js';

const Stack = createNativeStackNavigator();

const App = () => {
  const [carregando, setCarregando] = useState(true);
  const [rotaInicial, setRotaInicial] = useState('Login');

  useEffect(() => {
    const verificarToken = async () => {
      try {
        const token = await AsyncStorage.getItem('token');

        if (token) {
          setRotaInicial('Index');
        } 
        else {
          setRotaInicial('Login');
        }

      } 
      catch (erro) {
        console.log('Erro ao verificar token:', erro);
      } finally {
        setCarregando(false);
      }
    };

    verificarToken();
  }, []);

  if (carregando) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#121212' }}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName={rotaInicial}>
        <Stack.Screen 
          name="Login" 
          component={Login} 
          options={{ headerShown: false }}
        />
        <Stack.Screen 
          name="Registrar" 
          component={Registrar} 
          options={{ headerShown: false }}
        />
        <Stack.Screen 
          name="Index" 
          component={Index} 
          options={{
            title: 'Lima School',
            headerStyle: { backgroundColor: '#121212' },
            headerTintColor: 'white',
            headerLeft: null,
            headerBackVisible: false
          }}
        />
        <Stack.Screen 
          name="Criar Curso" 
          component={CriarCurso} 
          options={{
            title: '',
            headerStyle: { backgroundColor: '#121212' },
            headerTintColor: 'white',
            headerBackTitle: 'Voltar'
          }}
        />
        <Stack.Screen 
          name="Detalhes Curso" 
          component={DetalhesCurso} 
          options={{
            title: '',
            headerStyle: { backgroundColor: '#121212' },
            headerTintColor: 'white',
            headerBackTitle: 'Voltar'
          }}
        />
        <Stack.Screen 
          name="Editar Curso" 
          component={EditarCurso} 
          options={{
            title: '',
            headerStyle: { backgroundColor: '#121212' },
            headerTintColor: 'white',
            headerBackTitle: 'Voltar'
          }}
        />
        <Stack.Screen 
          name="Meu Perfil" 
          component={MeuPerfil} 
          options={{
            title: '',
            headerStyle: { backgroundColor: '#121212' },
            headerTintColor: 'white',
            headerBackTitle: 'Voltar'
          }}
        />
        <Stack.Screen 
          name="Alterar Senha" 
          component={AlterarSenha} 
          options={{
            title: '',
            headerStyle: { backgroundColor: '#121212' },
            headerTintColor: 'white',
            headerBackTitle: 'Voltar'
          }}
        />
        <Stack.Screen 
          name="Exclusao Geral" 
          component={ExclusaoGeral} 
          options={{
            title: '',
            headerStyle: { backgroundColor: '#121212' },
            headerTintColor: 'white',
            headerBackTitle: 'Voltar'
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default App;