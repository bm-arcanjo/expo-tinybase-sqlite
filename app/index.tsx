import { Item } from "@/components/Item";
import * as SQLite from "expo-sqlite";
import { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { createStore } from "tinybase";
import { createExpoSqlitePersister } from "tinybase/persisters/persister-expo-sqlite";
import { useCreatePersister } from "tinybase/ui-react";

const store = createStore();

const TABLE_NAME = "products";

type ProductStore = {
  description: string;
  done: boolean;
};

type Product = ProductStore & {
  id: string;
};

export default function Index() {
  const [description, setDescription] = useState("");
  const [products, setProducts] = useState<Product[]>([]);

  useCreatePersister(
    store,
    (store) =>
      createExpoSqlitePersister(store, SQLite.openDatabaseSync("products.db")),
    [],
    (persister) => persister.load().then(persister.startAutoSave),
  );

  const fetchProducts = () => {
    const data = store.getTable(TABLE_NAME);
    const response = Object.entries(data).map(([id, product]) => ({
      id,
      description: String(product.description),
      done: Boolean(product.done),
    }));
    setProducts(response);
  };

  const addProduct = () => {
    if (!description || description.trim() === "") {
      return Alert.alert("Erro", "A descrição do produto não pode ser vazia.");
    }

    const id = Math.random().toString(36).substring(2, 9);

    store.setRow(TABLE_NAME, id, { description, done: false });

    setDescription("");
  };

  const removeProduct = (id: string) => {
    store.delRow(TABLE_NAME, id);
  };

  const toggleProductStatus = (id: string) => {
    const product = store.getRow(TABLE_NAME, id);
    if (product) {
      store.setRow(TABLE_NAME, id, { ...product, done: !product.done });
    }
  };

  useEffect(() => {
    const listener = store.addTableListener(TABLE_NAME, fetchProducts);
    fetchProducts();

    return () => {
      store.delListener(listener);
    };
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.form}>
        <TextInput
          placeholder="O que você precisa comprar"
          style={styles.input}
          value={description}
          onChangeText={setDescription}
        />
      </View>

      <Pressable style={styles.button} onPress={addProduct}>
        <Text style={styles.buttonText}>Adicionar</Text>
      </Pressable>

      <FlatList
        data={products}
        keyExtractor={(_item, index) => index.toString()}
        renderItem={({ item }) => (
          <Item
            data={item}
            onStatus={() => toggleProductStatus(item.id)}
            onRemove={() => removeProduct(item.id)}
          />
        )}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={<Text>Adicione um produto para começar</Text>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 20,
    backgroundColor: "#fff",
    padding: 20,
  },
  form: {
    width: "100%",
  },
  input: {
    backgroundColor: "lightgray",
    borderColor: "gray",
    borderWidth: 1,
    borderRadius: 8,
    height: 40,
    paddingHorizontal: 14,
    width: "100%",
  },
  button: {
    backgroundColor: "#000",
    borderRadius: 8,
    height: 40,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#fff",
    textAlign: "center",
    lineHeight: 40,
  },
});
