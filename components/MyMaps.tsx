import { Platform } from "react-native";
import MapView from "react-native-maps";
import WebMapView from "react-native-web-maps";

const MyMap = () => {
    const Map = Platform.OS === "web" ? WebMapView : MapView;
    return <Map style={{ flex: 1 }} />;
};
