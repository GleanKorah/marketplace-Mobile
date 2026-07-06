import React, { useState } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Alert,
} from 'react-native';
import api from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';


import MapView, {
  Marker,
} from 'react-native-maps';

const MapPickerScreen = ({
  navigation,
  route,
}: any) => {

  const [location, setLocation] = useState({
  latitude:
    route?.params?.latitude
      ? Number(route.params.latitude)
      : 1.4748,

  longitude:
    route?.params?.longitude
      ? Number(route.params.longitude)
      : 124.8421,
});

console.log(
  'MAP PARAMS',
  route?.params
);

  const saveLocation = async () => {

  try {

    const response =
      await api.put(
        '/profile',
        {
          latitude:
            location.latitude,

          longitude:
            location.longitude,
        }
      );

        console.log(
  'SAVE LOCATION',
  {
    latitude: location.latitude,
    longitude: location.longitude,
  }
);
    const updatedUser = response.data;

      console.log(
  'UPDATED USER',
  updatedUser
);

    await AsyncStorage.setItem(
      'user',
      JSON.stringify(
        updatedUser
      )
    );

    Alert.alert(
      'Sukses',
      'Lokasi berhasil diperbarui'
    );

    navigation.goBack();

  } catch (error: any) {

  console.log(
    'LOCATION ERROR',
    error.response?.data
  );

  Alert.alert(
    'Error',
    JSON.stringify(
      error.response?.data ||
      error.message
    )
  );
}
};

//   return (
//     <View
//       style={{
//         flex:1,
//       }}
//     >

//       <MapView
//         style={{
//           flex:1,
//         }}
//         initialRegion={{
//           latitude:
//             location.latitude,
//           longitude:
//             location.longitude,
//           latitudeDelta:0.01,
//           longitudeDelta:0.01,
//         }}
//         onPress={(e) =>
//           setLocation(
//             e.nativeEvent.coordinate
//           )
//         }
//       >

//         <Marker
//           coordinate={location}
//         />

//       </MapView>

//       <TouchableOpacity
//         style={styles.button}
//         onPress={saveLocation}
//       >
//         <Text
//           style={styles.buttonText}
//         >
//           Simpan Lokasi
//         </Text>
//       </TouchableOpacity>

//     </View>
//   );


return (
  <View style={{ flex: 1 }}>

    <MapView
      style={{ flex: 1 }}
      initialRegion={{
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }}
      onPress={(e) => {
        setLocation(
          e.nativeEvent.coordinate
        );
      }}
    >
      <Marker
        coordinate={location}
      />
    </MapView>

    <TouchableOpacity
      style={styles.button}
      onPress={saveLocation}
    >
      <Text
        style={styles.buttonText}
      >
        Simpan Lokasi
      </Text>
    </TouchableOpacity>

  </View>
);
};

const styles = StyleSheet.create({
  button:{
    position:'absolute',
    bottom:30,
    left:20,
    right:20,
    backgroundColor:'#3B82F6',
    padding:15,
    borderRadius:12,
    alignItems:'center',
  },

  buttonText:{
    color:'#fff',
    fontWeight:'bold',
    fontSize:16,
  },
});

export default MapPickerScreen;