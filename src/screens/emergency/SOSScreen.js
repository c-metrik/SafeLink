import { View, Text, Button, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';
import SOSButton from '../../components/emergency/SOSButton';
import SOSStatusBar from '../../components/emergency/SOSStatusBar';
import { useReadiness } from '../../context/DeviceReadinessContext';
import { useSOS } from '../../hooks/useSOS';
import { SOS_STATES } from '../../constants/sosStates';
import { getSOSPresentation } from '../../utils/sosPresentation';
import { sharedStyles } from '../../styles/sharedStyles';
import { colors, spacing, fontSize } from '../../styles/theme';


export default function SOSScreen() {
    const readiness = useReadiness();
    const operation = useSOS();
    const insets = useSafeAreaInsets();

    const presentation = getSOSPresentation(
        readiness,
        operation
    );

    const hasResult = [
        SOS_STATES.COMPLETE,
        SOS_STATES.PARTIAL,
        SOS_STATES.FAILED,
        SOS_STATES.UNCONFIRMED,
    ].includes(operation.state);

    const { cancelPendingActivation } = operation;

    useFocusEffect(
        useCallback(() => {
            return () => {
                cancelPendingActivation();
            };
        }, [])
    );

    return (
        <View
            style={[
                sharedStyles.container,
                { paddingBottom: insets.bottom },
            ]}
        >
            <SOSStatusBar readiness={readiness} />

            <View style={styles.main}>
                <SOSButton
                    {...presentation}
                    onPressIn={operation.startActivation}
                    onPressOut={operation.cancelActivation}
                />
            </View>

            <View style={styles.footer}>
                {operation.error && (
                    <Text style={styles.error}>
                        {operation.error}
                    </Text>
                )}

                {operation.state === SOS_STATES.IDLE &&
                    readiness.blockingReasons.length > 0 && (
                        <Text style={styles.warning}>
                            {readiness.blockingReasons.join('\n')}
                        </Text>
                    )}

                {hasResult && (
                    <Button
                        title="Reset SOS"
                        color={colors.primary}
                        onPress={operation.resetOperation}
                    />
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    main: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    footer: {
        minHeight: 100,
        paddingHorizontal: spacing.xl,
        paddingBottom: spacing.lg,
        justifyContent: 'center',
        gap: spacing.sm,
    },
    error: {
        color: colors.danger,
        fontSize: fontSize.small,
        textAlign: 'center',
    },
    warning: {
        color: colors.warning,
        fontSize: fontSize.small,
        textAlign: 'center',
    },
});
