import { useEffect, useState } from 'react';

export function useAPI(url, initialData = null) {
    const [state, setState] = useState({
        url: null,
        data: initialData,
        error: '',
    });

    useEffect(() => {
        if (!url) return;

        const controller = new AbortController();

        fetch(url, { signal: controller.signal })
            .then((res) => {
                if (!res.ok) throw new Error(`Lỗi tải dữ liệu (${res.status})`);
                return res.json();
            })
            .then((json) => {
                setState({ url, data: json, error: '' });
            })
            .catch((err) => {
                if (err.name === 'AbortError') return;
                setState((prev) => ({
                    url,
                    data: prev.data,
                    error: err.message || 'Không thể kết nối tới API.',
                }));
            });

        return () => controller.abort();
    }, [url]);

    const loading = Boolean(url) && state.url !== url;
    const data = state.url === url ? state.data : initialData;
    const error = state.url === url ? state.error : '';

    return { data, loading, error };
}