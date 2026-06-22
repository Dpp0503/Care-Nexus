import { useEffect, useState } from "react"
import { getAllUsers } from "../../../axios/Admin/getAllUsers.js"
import { toggleProfileActive } from "../../../axios/Admin/toggleProfileActive.js";

export const UserList = () => {
    const [users, setUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState(null);

    const fetchUsers = async () => {
        try {
            const response = await getAllUsers();
            if(response.data.length === 0) {
                setError("No users found");
            } else {
                setUsers(response.data);
            }
        } catch (err) {
            setError(err.message || "Failed to fetch users");
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleActive = async (id, isActive) => {
        try {
            const response = await toggleProfileActive({id, isActive});
            if (response.status === 200) {
                await fetchUsers();
            }
            else{
                setError(response.data || "Failed to toggle active");
            }
        } catch (err) {
            setError(err.message || "Failed to toggle active");
        }
    }
    return (
        <div>
            <h1>User List</h1>
            {isLoading && <div>Loading...</div>}
            {!isLoading && error && <div className="text-red-500">{error}</div>}
            {!isLoading && !error && 
            <div>
                <table>
                    <thead>
                    <tr>
                        <th>Id</th>
                        <th>Username</th>
                        <th>Role</th>
                        <th>Active</th>
                        <th>Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                        {users.map((user) => (
                            <tr key={user.id}>
                                <td>{user.id}</td>
                                <td>{user.username}</td>
                                <td>{user.roles.join(", ")}</td>
                                <td>{user.isActive ? "Yes" : "No"}</td>
                                <td>{user.isActive ? <button onClick={() => {handleActive(user.id, user.isActive)}}>Deactivate</button> : <button onClick={() => {handleActive(user.id, user.isActive)}}>Activate</button>}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            }
        </div>
    )
}