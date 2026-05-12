// package com.hospital.management.hospitalbackend.model;

// import java.util.List;
// import java.util.Set;
// import java.util.stream.Collectors;

// import org.springframework.boot.security.autoconfigure.SecurityProperties.User;
// import org.springframework.security.core.GrantedAuthority;
// import org.springframework.security.core.authority.SimpleGrantedAuthority;
// import org.springframework.security.core.userdetails.UserDetails;

// public class CustomUserDetails {

//     private final Long id;
//     private final String username;
//     private final String password;
//     private final Set<GrantedAuthority> authorities;

//     public CustomUserDetails(Users users) {
//         this.id = users.getId();
//         this.username = users.getUsername();
//         this.password = users.getPassword();
//         this.authorities = new SimpleGrantedAuthority(users.getRole());
//         // this.authorities = users.getRoles()
//         //         .stream()
//         //         .map(r -> new SimpleGrantedAuthority(r.getName()))
//         //         .collect(Collectors.toSet());
//     }
// }


