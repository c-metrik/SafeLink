import { requireSupabase } from './supabaseClient';


export async function uploadRemoteSnapshot(snapshot) {
    const client = requireSupabase();

    const { error } = await client.rpc(
        'backup_safelink',
        {
            p_name: snapshot.profile.name,
            p_contacts: snapshot.contacts,
        }
    );

    if (error) {
        throw error;
    }
}

export async function fetchRemoteSnapshot() {
    const client = requireSupabase();

    const { data, error } = await client.rpc(
        'restore_safelink'
    );

    if (error) {
        throw error;
    }

    return data;
}
