import React, { useState } from 'react';
import { View, Button, StyleSheet, Text, TextInput, Alert } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../App';

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'Home'>;
};

export default function HomeScreen({ navigation }: Props) {
  const handleCreateRoom = () => {
    navigation.navigate('Server');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Jogo Academia - Host</Text>

      <View style={styles.buttonContainer}>
        <Button
          title="Criar Sala"
          onPress={handleCreateRoom}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  title: { fontSize: 24, marginBottom: 40 },
  label: { fontSize: 16, marginBottom: 10 },
  input: {
    width: '80%',
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    marginBottom: 30,
    borderRadius: 5,
  },
  buttonContainer: {
    width: '60%',
  },
});