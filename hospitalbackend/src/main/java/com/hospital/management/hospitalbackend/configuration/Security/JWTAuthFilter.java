package com.hospital.management.hospitalbackend.configuration.Security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.io.IOException;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.filter.OncePerRequestFilter;

import com.hospital.management.hospitalbackend.model.Users;
import com.hospital.management.hospitalbackend.repo.UsersRepo;

import org.springframework.stereotype.Component;

@Component
@Data
@EqualsAndHashCode(callSuper = false)
public class JWTAuthFilter extends OncePerRequestFilter{

    private final JWTTokenGenerationService jwtTokenGenerationService;
    private final UsersRepo usersRepo;
    public void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) throws ServletException, IOException {
        final String authHeader = request.getHeader("Authorization");
        System.out.println("Authorization Header: " + authHeader);
        if(authHeader == null || !authHeader.startsWith("Bearer "))
        {
            filterChain.doFilter(request, response);
            return;
        }
        String token = authHeader.substring(7);
        String userId = null;
        
        try {
            userId = jwtTokenGenerationService.getUserId(token);
        } catch (Exception e) {
            System.out.println("Invalid or expired JWT Token: " + e.getMessage());
        }

       

        if(userId != null && SecurityContextHolder.getContext().getAuthentication()== null)
        {
            Users user = usersRepo.findById(Long.parseLong(userId)).orElseThrow(() -> new UsernameNotFoundException("User not found")); //we can use loadUserByUsername as well
            UsernamePasswordAuthenticationToken userPassAuthToken = new UsernamePasswordAuthenticationToken(user, null, user.getAuthorities());
            SecurityContextHolder.getContext().setAuthentication(userPassAuthToken);
        }
        filterChain.doFilter(request, response);
    }
}
