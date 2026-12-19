public class UserService {
    public String processUser(
            String type, String name, int age,
            String email, boolean isActive, String role, int dept) {
        if (type.equals("admin")) {
            if (age > 18) {
                if (isActive) {
                    if (role.equals("super")) {
                        return "Admin Super: " + name;
                    } else {
                        return "Admin: " + name;
                    }
                } else {
                    return "Inactive Admin";
                }
            } else {
                return "Too young";
            }
        } else if (type.equals("user")) {
            if (age > 18) {
                return "User: " + name;
            } else {
                return "Young User";
            }
        }
        return "Unknown";
    }
}
