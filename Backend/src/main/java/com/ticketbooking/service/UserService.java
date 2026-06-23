package com.ticketbooking.service;

import com.ticketbooking.config.CustomUserDetails;
import com.ticketbooking.dto.UserRequestDto;
import com.ticketbooking.dto.UserResponseDto;
import com.ticketbooking.exception.GeneralException;
import com.ticketbooking.exception.UserNotFound;
import com.ticketbooking.model.User;
import com.ticketbooking.repository.UserRepository;
import jakarta.servlet.http.HttpSession;
import jakarta.transaction.Transactional;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.GetMapping;

import java.util.Currency;

@Service
public class UserService {

    UserRepository userRepository;
PasswordEncoder passwordEncoder;


    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }


    public UserResponseDto createUser(UserRequestDto userRequestDto) {

        if(!userRepository.findByEmail(userRequestDto.getEmail()).isEmpty()){
            throw new UserNotFound("user already exista");

        }

        User user = new User();
        user.setEmail(userRequestDto.getEmail());
        user.setPassword(passwordEncoder.encode(userRequestDto.getPassword()));
        user.setName(userRequestDto.getName());
        user.setRole(User.Role.USER);

        userRepository.save(user);
        return convertToDTO(user);



    }



    private UserResponseDto convertToDTO(User user) {
        UserResponseDto dto = new UserResponseDto();
        dto.setId(user.getId());
        dto.setName(user.getName());
        dto.setEmail(user.getEmail());
        dto.setRole(user.getRole());
        dto.setNumberOfBookings(user.getBookings() != null ? user.getBookings().size() : 0);
        return dto;
    }

@Transactional
    public void deleteUser(String email) {

      User user =  userRepository.findByEmail(email).orElseThrow(()-> new UserNotFound("user not found"));

       long row = userRepository.deleteByEmail(email);


    }
@Transactional
    public String updatePassword(String email, String password) {

       try{

         User user =  userRepository.findByEmail(email).orElseThrow(()-> new UserNotFound("user not found"));

         user.setPassword(passwordEncoder.encode(password));

         userRepository.save(user);


         return "password updated";
       } catch (Exception e) {
           throw new GeneralException("failed to update the password");
       }
    }
}
