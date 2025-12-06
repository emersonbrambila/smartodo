import { addToast } from "@heroui/toast";

export function toast(title?: string, message?: string, color?: "default" | "success" | "warning" | "foreground" | "primary" | "secondary" | "danger" | undefined) {
    return addToast({
        title: title ?? '',
        description: message ?? '',
        hideIcon: true,
        timeout: 3000,
        shouldShowTimeoutProgress: true,
        color: color ?? 'default',
    });
}