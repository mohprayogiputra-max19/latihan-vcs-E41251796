/**
 * Layanan pemformatan status pengguna berdasarkan tipe akun, usia, dan status aktif.
 */
public class UserServiceRefactored {
    private static final int MIN_ADULT_AGE = 18;
    private static final String ADMIN_TYPE = "admin";
    private static final String USER_TYPE = "user";
    private static final String SUPER_ROLE = "super";

    private static final String MSG_TOO_YOUNG = "Too young";
    private static final String MSG_INACTIVE_ADMIN = "Inactive Admin";
    private static final String MSG_YOUNG_USER = "Young User";
    private static final String MSG_UNKNOWN = "Unknown";

    /**
     * Objek data pengguna (Parameter Object) untuk menghindari primitive obsession.
     */
    public static class UserData {
        private final String type;
        private final String name;
        private final int age;
        private final boolean active;
        private final String role;

        public UserData(String type, String name, int age, boolean active, String role) {
            this.type = type;
            this.name = name;
            this.age = age;
            this.active = active;
            this.role = role;
        }

        public String getType() {
            return type;
        }

        public String getName() {
            return name;
        }

        public int getAge() {
            return age;
        }

        public boolean isActive() {
            return active;
        }

        public String getRole() {
            return role;
        }
    }

    /**
     * Memformat label status pengguna sesuai tipe akun dan aturan validasi.
     *
     * @param userData data pengguna yang akan diproses
     * @return label status pengguna yang sesuai
     */
    public String formatUserStatus(UserData userData) {
        if (userData == null || userData.getType() == null) {
            return MSG_UNKNOWN;
        }
        if (ADMIN_TYPE.equals(userData.getType())) {
            return formatAdminStatus(userData);
        }
        if (USER_TYPE.equals(userData.getType())) {
            return formatRegularUserStatus(userData);
        }
        return MSG_UNKNOWN;
    }

    private String formatAdminStatus(UserData userData) {
        if (!isAdult(userData.getAge())) {
            return MSG_TOO_YOUNG;
        }
        if (!userData.isActive()) {
            return MSG_INACTIVE_ADMIN;
        }
        if (SUPER_ROLE.equals(userData.getRole())) {
            return "Admin Super: " + userData.getName();
        }
        return "Admin: " + userData.getName();
    }

    private String formatRegularUserStatus(UserData userData) {
        if (!isAdult(userData.getAge())) {
            return MSG_YOUNG_USER;
        }
        return "User: " + userData.getName();
    }

    private boolean isAdult(int age) {
        return age > MIN_ADULT_AGE;
    }
}
