import { MaterialIcons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

type ItemData = {
  description: string;
  done: boolean;
};

type Props = {
  data: ItemData;
  onStatus: () => void;
  onRemove: () => void;
};

export function Item({ data, onStatus, onRemove }: Props) {
  return (
    <View style={styles.container}>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <TouchableOpacity activeOpacity={0.8} onPress={onStatus}>
          <MaterialIcons
            name={data.done ? "check-box" : "check-box-outline-blank"}
            size={18}
            color={data.done ? "green" : "gray"}
          />
        </TouchableOpacity>

        <Text style={styles.description}>{data.description}</Text>
      </View>

      <TouchableOpacity onPress={onRemove}>
        <MaterialIcons name="delete" size={18} color="#828282" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 16,
    gap: 12,
    width: "100%",
  },
  description: {
    fontSize: 16,
    fontWeight: "500",
  },
});
