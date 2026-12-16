import { useState } from 'react';
import { Button, Alert } from 'react-native';
import { colors } from '../../styles/theme';


export default function ResolutionButton({
    title,
    onAction,
}) {
    const [busy, setBusy] = useState(false);

    async function handlePress() {
        if (busy) {
            return;
        }

        setBusy(true);

        try {
            await onAction();
        } catch {
            Alert.alert(
                'Unable to complete action',
                'Please try again or check your device settings.'
            );
        } finally {
            setBusy(false);
        }
    }

    return (
        <Button
            title={busy ? 'Please wait...' : title}
            color={colors.primary}
            disabled={busy}
            onPress={handlePress}
        />
    );
}
