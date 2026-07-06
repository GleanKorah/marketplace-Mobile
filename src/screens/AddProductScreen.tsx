import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Image,
} from 'react-native';

import api from '../services/api';

import * as ImagePicker from 'expo-image-picker';

const AddProductScreen = () => {

    //const [categoryId] = useState(1);

  const [name, setName] = useState('');
  const [size, setSize] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [description, setDescription] = useState('');

  const [image, setImage] = useState<any>(null);

const saveProduct = async () => {
  try {

    const formData = new FormData();

    formData.append('category_id', '1');
    formData.append('name', name);
    formData.append('size', size);
    formData.append('price', price);
    formData.append('stock', stock);
    formData.append('description', description);

    if (image) {
      formData.append('image', {
        uri: image.uri,
        name: 'product.jpg',
        type: 'image/jpeg',
      } as any);
    }

    await api.post(
      '/products',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    Alert.alert(
      'Berhasil',
      'Produk berhasil ditambahkan'
    );

    setName('');
    setSize('');
    setPrice('');
    setStock('');
    setDescription('');
    setImage(null);

  } catch (error: any) {

    console.log(
      error?.response?.data || error
    );

    Alert.alert(
      'Error',
      'Gagal menyimpan produk'
    );
  }
};

const pickImage = async () => {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    quality: 0.8,
  });

  if (!result.canceled) {
    setImage(result.assets[0]);
  }
};
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{
        padding: 16
      }}
    >
      <Text style={styles.title}>
        Tambah Produk
      </Text>

      <TouchableOpacity
  style={styles.imageButton}
  onPress={pickImage}
>
  <Text>Pilih Foto Produk</Text>
</TouchableOpacity>

{image && (
  <Image
    source={{ uri: image.uri }}
    style={{
      width: '100%',
      height: 200,
      borderRadius: 10,
      marginBottom: 15
    }}
  />
)}

      <Text style={styles.label}>
        Nama Produk
      </Text>

      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder="Masukkan nama produk"
      />

      <Text style={styles.label}>
        Ukuran
      </Text>

      <TextInput
        style={styles.input}
        value={size}
        onChangeText={setSize}
        placeholder="Contoh: 1 Kg"
      />

      <Text style={styles.label}>
        Harga
      </Text>

      <TextInput
        style={styles.input}
        value={price}
        onChangeText={setPrice}
        keyboardType="numeric"
        placeholder="50000"
      />

      <Text style={styles.label}>
        Stok
      </Text>

      <TextInput
        style={styles.input}
        value={stock}
        onChangeText={setStock}
        keyboardType="numeric"
        placeholder="10"
      />

      <Text style={styles.label}>
        Deskripsi
      </Text>

      <TextInput
        style={[
          styles.input,
          {
            height: 100
          }
        ]}
        multiline
        value={description}
        onChangeText={setDescription}
        placeholder="Deskripsi produk"
      />

      <TouchableOpacity
        style={styles.button}
        onPress={saveProduct}
      >
        <Text style={styles.buttonText}>
          Simpan Produk
        </Text>
      </TouchableOpacity>

    </ScrollView>
  );
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff'
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20
  },
  label: {
    marginBottom: 5,
    fontWeight: '600'
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 12,
    marginBottom: 15
  },
  button: {
    backgroundColor: '#10B981',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center'
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold'
  },
  imageButton: {
  borderWidth: 1,
  borderColor: '#ddd',
  borderRadius: 10,
  padding: 15,
  alignItems: 'center',
  marginBottom: 15,
},
});

export default AddProductScreen;