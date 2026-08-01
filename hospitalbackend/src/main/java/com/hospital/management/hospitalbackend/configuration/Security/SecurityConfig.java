package com.hospital.management.hospitalbackend.configuration.Security;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import com.hospital.management.hospitalbackend.model.Enum.RoleType;

import lombok.Data;

@Data
@Configuration
public class SecurityConfig {
    
    private final JWTAuthFilter jwtAuthFilter;

    @Value("${cors.allowed.origins}")
    private List<String> allowedOrigins;

    @Bean
    public  SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception{
        http
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .csrf(csrf ->csrf.disable())
            .sessionManagement(session->session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/patient/**").hasAnyRole(RoleType.PATIENT.name(), RoleType.ADMIN.name())
                .requestMatchers("/doctor/**").hasAnyRole(RoleType.DOCTOR.name(), RoleType.ADMIN.name())
                .requestMatchers("/admin/**").hasRole(RoleType.ADMIN.name())
                .requestMatchers("/user/**").hasAnyRole(RoleType.PATIENT.name(), RoleType.DOCTOR.name(), RoleType.ADMIN.name())
                .requestMatchers("/test/**").permitAll()
                .requestMatchers("/auth/**").permitAll()
                .requestMatchers("/payment/**").hasAnyRole(RoleType.DOCTOR.name(), RoleType.ADMIN.name(), RoleType.PATIENT.name())
                .requestMatchers("/insurance/**").hasAnyRole(RoleType.ADMIN.name(), RoleType.DOCTOR.name(), RoleType.PATIENT.name())
                .requestMatchers("/reports/**").hasAnyRole(RoleType.PATIENT.name(), RoleType.DOCTOR.name(), RoleType.ADMIN.name())
                .anyRequest().authenticated())
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
            return http.build();                
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource()
    {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(allowedOrigins);
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        configuration.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration configuration) throws Exception
    {
        return configuration.getAuthenticationManager();
    }

    @Bean
    public PasswordEncoder passwordEncoder()
    {
        return new BCryptPasswordEncoder();
    }

}
