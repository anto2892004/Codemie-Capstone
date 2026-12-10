@EPMCDMETST-76737 @regression
Feature: Regression of existing price and quantity validation
  Existing validations (M-1 to M-6) must keep working once the discount field exists,
  and any error must still hide the results.

  Background:
    Given the bill calculator page is open

  @FR-5 @REG-PRICE
  Scenario Outline: Invalid price shows its message and hides results
    When the user calculates price "<price>", quantity "2" and discount "10"
    Then the price error "<message>" is shown
    And the price input is marked aria-invalid "true"
    And no discount error is visible
    And the results area is hidden and empty

    Examples:
      | price      | message                                                                 | reason           |
      |            | Enter the item price.                                                   | blank (M-1)      |
      | 0          | Item price must be a number greater than 0 with up to 2 decimal places. | zero (M-3)       |
      | 0.00       | Item price must be a number greater than 0 with up to 2 decimal places. | zero (M-3)       |
      | -5         | Item price must be a number greater than 0 with up to 2 decimal places. | negative (M-3)   |
      | abc        | Item price must be a number greater than 0 with up to 2 decimal places. | text (M-3)       |
      | 1.234      | Item price must be a number greater than 0 with up to 2 decimal places. | 3 decimals (M-3) |
      | 1000000.01 | Item price must not exceed 1,000,000.00.                                | above max (M-5)  |
      | 10000000   | Item price must not exceed 1,000,000.00.                                | 8 digits (M-5)   |

  @FR-5 @REG-QTY
  Scenario Outline: Invalid quantity shows its message and hides results
    When the user calculates price "50.00", quantity "<quantity>" and discount "10"
    Then the quantity error "<message>" is shown
    And the quantity input is marked aria-invalid "true"
    And no discount error is visible
    And the results area is hidden and empty

    Examples:
      | quantity | message                                              | reason          |
      |          | Enter the item quantity.                             | blank (M-2)     |
      | 0        | Item quantity must be a whole number greater than 0. | zero (M-4)      |
      | -1       | Item quantity must be a whole number greater than 0. | negative (M-4)  |
      | 1.5      | Item quantity must be a whole number greater than 0. | decimal (M-4)   |
      | two      | Item quantity must be a whole number greater than 0. | text (M-4)      |
      | 10001    | Item quantity must not exceed 10,000.                | above max (M-6) |
      | 100000   | Item quantity must not exceed 10,000.                | 6 digits (M-6)  |

  @REG-PRICE @REG-QTY
  Scenario: Boundary price 1000000.00 and quantity 10000 are accepted
    When the user calculates price "1000000.00", quantity "10000" and discount ""
    Then the results are shown
    And no price or quantity error is visible

  @REG-PRICE @REG-QTY
  Scenario: Smallest price 0.01 and quantity 1 are accepted
    When the user calculates price "0.01", quantity "1" and discount ""
    Then the results are shown with Subtotal "0.01", Discount amount "0.00" and Final total "0.01"

  @REG-PRICE @REG-QTY @AC-2
  Scenario: Blank discount keeps the original total behaviour, subtotal equals final total
    When the user calculates price "12.34", quantity "5" and discount ""
    Then the results are shown with Subtotal "61.70", Discount amount "0.00" and Final total "61.70"
