import NetInfo from '@react-native-community/netinfo';


export async function requireInternetConnection() {
    const state = await NetInfo.fetch();

    if (
        state.isConnected === false ||
        state.isInternetReachable === false
    ) {
        throw new Error('No internet connection.');
    }
}
