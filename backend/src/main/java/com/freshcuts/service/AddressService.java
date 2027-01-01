package com.freshcuts.service;

import com.freshcuts.dto.OrderDto.AddressDto;
import com.freshcuts.dto.OrderDto.AddressRequest;
import com.freshcuts.entity.User;
import com.freshcuts.entity.UserAddress;
import com.freshcuts.exception.ApiException;
import com.freshcuts.repository.UserAddressRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AddressService {

    private final UserAddressRepository addressRepository;

    public AddressService(UserAddressRepository addressRepository) {
        this.addressRepository = addressRepository;
    }

    public List<AddressDto> listAddresses(User user) {
        return addressRepository.findByUserIdOrderByIsDefaultDescIdDesc(user.getId()).stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public AddressDto createAddress(User user, AddressRequest req) {
        List<UserAddress> existing = addressRepository.findByUserIdOrderByIsDefaultDescIdDesc(user.getId());
        boolean makeDefault = Boolean.TRUE.equals(req.isDefault()) || existing.isEmpty();
        if (makeDefault) {
            existing.forEach(a -> a.setDefault(false));
            addressRepository.saveAll(existing);
        }

        UserAddress addr = new UserAddress();
        addr.setUser(user);
        applyFields(addr, req, makeDefault);
        return toDto(addressRepository.save(addr));
    }

    @Transactional
    public AddressDto updateAddress(User user, Long addressId, AddressRequest req) {
        UserAddress addr = addressRepository.findByIdAndUserId(addressId, user.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Address not found"));
        boolean makeDefault = Boolean.TRUE.equals(req.isDefault());
        if (makeDefault) {
            List<UserAddress> all = addressRepository.findByUserIdOrderByIsDefaultDescIdDesc(user.getId());
            all.forEach(a -> a.setDefault(a.getId().equals(addressId)));
            addressRepository.saveAll(all);
        }
        applyFields(addr, req, makeDefault || addr.isDefault());
        return toDto(addressRepository.save(addr));
    }

    @Transactional
    public void deleteAddress(User user, Long addressId) {
        UserAddress addr = addressRepository.findByIdAndUserId(addressId, user.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Address not found"));
        addressRepository.delete(addr);
    }

    private void applyFields(UserAddress addr, AddressRequest req, boolean isDefault) {
        addr.setLabel(req.label().trim().toUpperCase());
        addr.setRecipientName(req.recipientName().trim());
        addr.setPhone(req.phone().trim());
        addr.setAddressLine1(req.addressLine1().trim());
        addr.setAddressLine2(req.addressLine2());
        addr.setLandmark(req.landmark());
        addr.setCity(req.city().trim());
        addr.setState(req.state().trim());
        addr.setPincode(req.pincode().trim());
        addr.setDefault(isDefault);
    }

    public AddressDto toDto(UserAddress a) {
        return new AddressDto(
                a.getId(), a.getLabel(), a.getRecipientName(), a.getPhone(),
                a.getAddressLine1(), a.getAddressLine2(), a.getLandmark(),
                a.getCity(), a.getState(), a.getPincode(), a.isDefault()
        );
    }
}
