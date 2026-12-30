package tz.co.cotronics;

public final class WhatsApp {
    private WhatsApp() {}

    public static String number(String value) {
        String phone = value == null ? "" : value.trim().replaceAll("[ ()-]", "");
        if (phone.matches("0[67][0-9]{8}")) phone = "255" + phone.substring(1);
        else phone = phone.replaceFirst("^(?:\\+|00)", "");
        if (!phone.matches("[1-9][0-9]{7,14}") ||
                (phone.startsWith("255") && phone.length() != 12)) {
            throw new IllegalArgumentException("Enter a WhatsApp number like 0712 345 678 or include the country code.");
        }
        return phone;
    }

    public static String link(String value) {
        return "https://wa.me/" + number(value);
    }

    // Older contact records may contain placeholder text or a complete link.
    public static String contactLink(String value) {
        if (value == null) return null;
        try {
            return link(value.replaceFirst("^https?://(?:wa\\.me/|api\\.whatsapp\\.com/send/?\\?phone=)", "")
                    .split("[?&#]", 2)[0]);
        } catch (IllegalArgumentException ignored) {
            return null;
        }
    }
}
