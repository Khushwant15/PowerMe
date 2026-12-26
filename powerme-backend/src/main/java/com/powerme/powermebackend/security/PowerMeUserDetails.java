package com.powerme.powermebackend.security;

import com.powerme.powermebackend.entity.User;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

public final class PowerMeUserDetails implements UserDetails {

    private final String email;
    private final String password;
    private final long tokenVersion;

    public PowerMeUserDetails(User user) {
        this.email = user.getEmail();
        this.password = user.getPassword();
        this.tokenVersion = user.getTokenVersion();
    }

    public long getTokenVersion() {
        return tokenVersion;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of();
    }

    @Override
    public String getPassword() {
        return password;
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return true;
    }
}
