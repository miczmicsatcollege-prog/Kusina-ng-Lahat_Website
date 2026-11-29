
const kusinaDB = window.supabase.createClient(
    'https://gqatqupdpjyxlduuwcmt.supabase.co',
    'sb_publishable_JD6LyJPv0vW_gVWLKTWgJg_lV6FHYtr'
);

async function kusinaApi(action, data = {}) {
    let response;

    // Customer registration
    if (action === 'register') {
        const phone = String(data.phone || '')
            .replace(/[\s-]+/g, '');

        if (
            !/^(09\d{9}|\+639\d{9})$/.test(phone) ||
            !String(data.name || '').trim() ||
            String(data.password || '').length < 8
        ) {
            throw Error(
                'Enter a valid name, Philippine mobile number and password (at least 8 characters).'
            );
        }

        response = await kusinaDB.auth.signUp({
            email: data.email,
            password: data.password,
            options: {
                data: {
                    name: data.name,
                    phone: phone
                },
                emailRedirectTo:
                    location.origin + location.pathname
            }
        });

        if (response.error) {
            throw Error(response.error.message);
        }

        if (!response.data.session) {
            throw Error(
                'Check your email to confirm your account, then sign in.'
            );
        }

        return { ok: true };
    }

    // Customer login
    if (action === 'login') {
        response = await kusinaDB.auth.signInWithPassword({
            email: data.email,
            password: data.password
        });
    }

    // Logout
    else if (action === 'logout') {
        response = await kusinaDB.auth.signOut();
    }

    // Database transactions
    else {
        response = await kusinaDB.rpc('kusina_api', {
            a: action,
            d: data
        });
    }

    // Error handling
    if (response.error) {
        throw Error(response.error.message);
    }

    return response.data || { ok: true };
}
