import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

const BecomeSellerScreen = ({ navigation }: any) => {
  const [ktp, setKtp] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const pickKtp = async () => {
    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        'Error',
        'Izin galeri diperlukan'
      );
      return;
    }

    const result =
      await ImagePicker.launchImageLibraryAsync({
        mediaTypes:
          ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

    if (!result.canceled) {
      setKtp(result.assets[0]);
    }
  };

  const becomeSeller = async () => {
    if (!ktp) {
      Alert.alert(
        'Error',
        'Silakan upload foto KTP'
      );
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();

      formData.append('ktp', {
        uri: ktp.uri,
        type: 'image/jpeg',
        name: 'ktp.jpg',
      } as any);

      const response = await api.post(
        '/become-seller',
        formData,
        {
          headers: {
            'Content-Type':
              'multipart/form-data',
          },
        }
      );

      const user = response.data.user;

      await AsyncStorage.setItem(
        'user',
        JSON.stringify(user)
      );

      Alert.alert(
        'Berhasil',
        'Akun berhasil menjadi penjual',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error: any) {
      console.log(error?.response?.data);

      Alert.alert(
        'Error',
        error?.response?.data?.message ||
          'Gagal menjadi penjual'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>
          Menjadi Penjual
        </Text>

        <Text style={styles.subtitle}>
          Upload foto KTP untuk
          mengaktifkan akun penjual
        </Text>

        <TouchableOpacity
          style={styles.uploadBox}
          onPress={pickKtp}
        >
          {ktp ? (
            <Image
              source={{ uri: ktp.uri }}
              style={styles.image}
            />
          ) : (
            <Text>
              Pilih Foto KTP
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={becomeSeller}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>
              Aktivasi Penjual
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default BecomeSellerScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  card: {
    margin: 20,
    padding: 20,
    backgroundColor: '#FFF',
    borderRadius: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subtitle: {
    color: '#6B7280',
    marginBottom: 20,
  },
  uploadBox: {
    height: 220,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderStyle: 'dashed',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },
  button: {
    backgroundColor: '#10B981',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFF',
    fontWeight: 'bold',
  },
});